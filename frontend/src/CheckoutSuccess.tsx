import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Navbar } from "./Navbar";

interface FinalizeOrderResponse {
    orderId: number;
    status: string;
    refunded: boolean;
    message: string;
}

export function CheckoutSuccess() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get("session_id")?.trim() ?? "";

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState<FinalizeOrderResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!sessionId) {
            setError("Missing checkout session_id in the URL.");
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        async function finalizeOrder() {
            try {
                setLoading(true);
                setError(null);
                setResult(null);

                const query = new URLSearchParams({ sessionId });
                const res = await fetch(
                    `http://localhost:8080/api/stripe/finalize-order?${query.toString()}`,
                    {
                        method: "POST",
                        credentials: "include",
                        signal: controller.signal,
                    }
                );

                const text = await res.text();
                let data: unknown = {};
                if (text) {
                    try {
                        data = JSON.parse(text);
                    } catch {
                        throw new Error(`Invalid JSON response from server: ${text}`);
                    }
                }

                if (!res.ok) {
                    const errMsg =
                        typeof data === "object" && data !== null && "error" in data
                            ? String((data as { error?: unknown }).error)
                            : `Request failed with status ${res.status}`;
                    throw new Error(errMsg);
                }

                if (!data || typeof data !== "object" || !("orderId" in data)) {
                    throw new Error("Server returned an empty or unexpected response.");
                }

                setResult(data as FinalizeOrderResponse);
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setError((err as Error).message || "Unable to finalize order.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        finalizeOrder();

        return () => controller.abort();
    }, [sessionId]);

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate("/results", {
            state: {
                initialQ: trimmed,
            },
        });
    }

    const isCanceled = result?.status === "CANCELED";

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="mx-auto w-full max-w-7xl flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-10 pt-24 pb-16">
                <section className="w-full max-w-lg rounded-sm border border-zinc-200 bg-white p-6 sm:p-8 shadow-xs">
                    {loading && (
                        <div className="space-y-3 py-4 text-center">
                            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-indigo-700" />
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                                Finalizing your order...
                            </h1>
                            <p className="text-sm text-zinc-600">
                                Verifying your payment and updating inventory.
                            </p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="space-y-4">
                            <span className="inline-flex items-center rounded-sm bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700">
                                Checkout Error
                            </span>
                            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                                Could not finalize order
                            </h1>
                            <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                                {error}
                            </p>
                            <div className="pt-2 flex flex-wrap gap-3">
                                <Link
                                    to="/cart"
                                    className="rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 transition"
                                >
                                    Back to Cart
                                </Link>
                                <Link
                                    to="/"
                                    className="rounded-sm border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition"
                                >
                                    Home
                                </Link>
                            </div>
                        </div>
                    )}

                    {!loading && !error && result && (
                        <div className="space-y-5">
                            <span
                                className={`inline-flex items-center rounded-sm px-3 py-1 text-xs font-semibold border ${
                                    isCanceled
                                        ? "bg-amber-50 text-amber-800 border-amber-200"
                                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                }`}
                            >
                                {isCanceled ? "Order Canceled" : "Order Confirmed"}
                            </span>

                            <div className="space-y-1.5">
                                <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                                    {isCanceled
                                        ? "Order canceled due to stock"
                                        : "Order finalized"}
                                </h1>
                                <p className="text-sm text-zinc-600">
                                    {result.message}
                                </p>
                            </div>

                            <dl className="divide-y divide-zinc-200 rounded-sm border border-zinc-200 bg-zinc-50/70 px-4 text-sm">
                                <div className="flex items-center justify-between py-3">
                                    <dt className="text-zinc-600">Order ID</dt>
                                    <dd className="font-mono font-bold text-zinc-900">
                                        #{result.orderId}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between py-3">
                                    <dt className="text-zinc-600">Status</dt>
                                    <dd className="font-semibold text-zinc-900">
                                        {result.status}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between py-3">
                                    <dt className="text-zinc-600">Refunded</dt>
                                    <dd className="font-semibold text-zinc-900">
                                        {result.refunded ? "Yes" : "No"}
                                    </dd>
                                </div>
                            </dl>

                            <div className="pt-1 flex flex-wrap gap-3">
                                <Link
                                    to="/orders"
                                    className="rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 transition"
                                >
                                    View Orders
                                </Link>
                                <Link
                                    to="/"
                                    className="rounded-sm border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition"
                                >
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}