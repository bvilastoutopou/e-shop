import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "./AuthContext";

interface AddressData {
    name?: string | null;
    phone?: string | null;
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    country?: string | null;
}

interface BillingDetailsData {
    orderId: number;
    status: string;
    totalPrice: number;
    createdAt: string;
    customerEmail?: string | null;
    billing?: AddressData | null;
    shipping?: AddressData | null;
}

export function BillingDetailsView() {
    const navigate = useNavigate();
    const { orderId } = useParams<{ orderId: string }>();
    const { user } = useAuth();

    const [details, setDetails] = useState<BillingDetailsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user?.id) {
            setLoading(false);
            setError("Please sign in to view billing details.");
            return;
        }

        if (!orderId) {
            setLoading(false);
            setError("Order ID is missing.");
            return;
        }

        const controller = new AbortController();

        async function loadBillingDetails() {
            try {
                setLoading(true);
                setError(null);

                const res = await fetch(
                    `http://localhost:8080/api/orders/${orderId}`,
                    {
                        credentials: "include",
                        signal: controller.signal,
                    }
                );

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data.error || `Request failed with status ${res.status}`);
                }

                setDetails({
                    orderId: Number(data.orderId ?? orderId),
                    status: String(data.status ?? ""),
                    totalPrice: Number(data.totalPrice ?? 0),
                    createdAt: data.createdAt ? String(data.createdAt) : "",
                    customerEmail: data.contactInfo?.customerEmail ?? null,
                    billing: data.contactInfo?.billing ?? null,
                    shipping: data.contactInfo?.shipping ?? null,
                });
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setError((err as Error).message || "Failed to load billing details");
                }
            } finally {
                setLoading(false);
            }
        }

        loadBillingDetails();

        return () => controller.abort();
    }, [user?.id, orderId]);

    

    return (
        <div className="min-h-screen bg-white text-zinc-900">


            <main className="pt-20 sm:pt-24 lg:pt-28 xl:pt-24 px-4 sm:px-6 lg:px-10 pb-24 max-w-7xl mx-auto">
                <div className="flex items-center justify-between gap-4 mb-6">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
                        Billing Details — Order #{details?.orderId ?? orderId}
                    </h1>
                    <button
                        type="button"
                        onClick={() => navigate("/orders")}
                        className="rounded-sm border border-zinc-300 bg-white px-3 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition cursor-pointer"
                    >
                        Back to Orders
                    </button>
                </div>

                {loading && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-600">
                        Loading billing details...
                    </p>
                )}

                {error && (
                    <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm sm:text-base lg:text-lg xl:text-sm text-rose-700">
                        {error}
                    </p>
                )}

                {!loading && !error && details && (
                    <div className="max-w-xl rounded-sm border border-zinc-200 bg-white p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                            <div>
                                <p className="text-sm font-bold text-zinc-900">
                                    Status: {details.status}
                                </p>
                                {details.createdAt && (
                                    <p className="text-xs text-zinc-500 mt-0.5">
                                        {new Date(details.createdAt).toLocaleString()}
                                    </p>
                                )}
                            </div>
                            <p className="text-base font-bold text-zinc-900">
                                {details.totalPrice} $
                            </p>
                        </div>

                        <div className="space-y-1 text-sm text-zinc-700">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                                Billing Information
                            </h2>
                            {details.billing?.name && (
                                <p className="font-semibold text-zinc-900">{details.billing.name}</p>
                            )}
                            {details.customerEmail && <p>{details.customerEmail}</p>}
                            {details.billing?.phone && <p>{details.billing.phone}</p>}
                            {details.billing?.line1 && <p>{details.billing.line1}</p>}
                            {details.billing?.line2 && <p>{details.billing.line2}</p>}
                            {(details.billing?.city || details.billing?.state || details.billing?.postalCode) && (
                                <p>
                                    {[
                                        details.billing?.city,
                                        details.billing?.state,
                                        details.billing?.postalCode,
                                    ]
                                        .filter(Boolean)
                                        .join(", ")}
                                </p>
                            )}
                            {details.billing?.country && <p>{details.billing.country}</p>}
                        </div>

                        <div className="space-y-1 text-sm text-zinc-700 border-t border-zinc-200 pt-4">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                                Shipping Information
                            </h2>
                            {details.shipping?.name && (
                                <p className="font-semibold text-zinc-900">{details.shipping.name}</p>
                            )}
                            {details.shipping?.phone && <p>{details.shipping.phone}</p>}
                            {details.shipping?.line1 && <p>{details.shipping.line1}</p>}
                            {details.shipping?.line2 && <p>{details.shipping.line2}</p>}
                            {(details.shipping?.city || details.shipping?.state || details.shipping?.postalCode) && (
                                <p>
                                    {[
                                        details.shipping?.city,
                                        details.shipping?.state,
                                        details.shipping?.postalCode,
                                    ]
                                        .filter(Boolean)
                                        .join(", ")}
                                </p>
                            )}
                            {details.shipping?.country && <p>{details.shipping.country}</p>}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}