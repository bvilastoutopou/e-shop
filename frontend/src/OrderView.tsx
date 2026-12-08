import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import { OrderViewItem, type OrderItemSummary } from "./OrderViewItem";
import { useAuth } from "./AuthContext";

interface CustomerOrderFilterValues {
    status: string;
    minTotal: string;
    maxTotal: string;
    fromDate: string;
    toDate: string;
}

export function OrdersView() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [search, setSearch] = useState("");
    const [orders, setOrders] = useState<OrderItemSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState("");
    const [minTotalFilter, setMinTotalFilter] = useState("");
    const [maxTotalFilter, setMaxTotalFilter] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const fetchOrders = useCallback(
        async (filters: CustomerOrderFilterValues, signal?: AbortSignal) => {
            if (!user?.id) return;

            try {
                setLoading(true);
                setError(null);

                const filterParams = new URLSearchParams();
                if (filters.status.trim()) filterParams.set("status", filters.status.trim());
                if (filters.minTotal.trim()) filterParams.set("minTotal", filters.minTotal.trim());
                if (filters.maxTotal.trim()) filterParams.set("maxTotal", filters.maxTotal.trim());
                if (filters.fromDate) filterParams.set("fromDate", filters.fromDate);
                if (filters.toDate) filterParams.set("toDate", filters.toDate);

                const hasFilters = filterParams.toString().length > 0;
                const query = new URLSearchParams({
                    userId: String(user.id),
                });

                if (hasFilters) {
                    filterParams.forEach((value, key) => {
                        query.set(key, value);
                    });
                }

                const url = hasFilters
                    ? `http://localhost:8080/api/orders/filter?${query.toString()}`
                    : `http://localhost:8080/api/order/get/all?${query.toString()}`;

                const res = await fetch(url, {
                    credentials: "include",
                    signal,
                });

                if (!res.ok) {
                    throw new Error(`Request failed with status ${res.status}`);
                }

                const data = await res.json();
                const mapped: OrderItemSummary[] = Array.isArray(data)
                    ? data
                          .filter((d) => String(d.status).toUpperCase() !== "CART")
                          .map((d) => ({
                              id: Number(d.id),
                              totalPrice: Number(d.totalPrice),
                              status: String(d.status),
                              createdAt: d.createdAt ? String(d.createdAt) : "",
                          }))
                    : [];

                setOrders(mapped);
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setError((err as Error).message || "Failed to load orders");
                }
            } finally {
                setLoading(false);
            }
        },
        [user?.id]
    );

    useEffect(() => {
        if (!user?.id) {
            setLoading(false);
            setError("Please sign in to view your orders.");
            return;
        }

        const controller = new AbortController();

        fetchOrders(
            {
                status: "",
                minTotal: "",
                maxTotal: "",
                fromDate: "",
                toDate: "",
            },
            controller.signal
        );

        return () => controller.abort();
    }, [user?.id, fetchOrders]);

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate(`/results`, {
            state: {
                initialQ: trimmed,
            },
        });
    }

    function handleViewOrder(order: OrderItemSummary) {
        navigate(`/orders/${order.id}`);
    }

    async function handleResetFilters() {
        setStatusFilter("");
        setMinTotalFilter("");
        setMaxTotalFilter("");
        setFromDate("");
        setToDate("");
        setIsFilterOpen(false);

        await fetchOrders({
            status: "",
            minTotal: "",
            maxTotal: "",
            fromDate: "",
            toDate: "",
        });
    }

    async function handleApplyFilters(e: React.FormEvent) {
        e.preventDefault();
        setIsFilterOpen(false);

        await fetchOrders({
            status: statusFilter,
            minTotal: minTotalFilter,
            maxTotal: maxTotalFilter,
            fromDate,
            toDate,
        });
    }

    return (
        <div className="min-h-screen bg-white text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="pt-20 sm:pt-24 lg:pt-28 xl:pt-24 px-4 sm:px-6 lg:px-10 pb-24 max-w-7xl mx-auto">
                <div className="mb-6 flex items-start justify-between gap-4">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
                        Your Orders
                    </h1>

                    {!loading && !error && (
                        <div className="flex flex-col items-end gap-2">
                            <span className="text-xs sm:text-sm font-medium text-zinc-500">
                                {orders.length} {orders.length === 1 ? "order" : "orders"}
                            </span>

                            <button
                                type="button"
                                onClick={() => setIsFilterOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-sm border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs hover:bg-zinc-50 transition-colors cursor-pointer"
                            >
                                <span>Filter</span>
                            </button>
                        </div>
                    )}
                </div>

                {loading && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-600">
                        Loading orders...
                    </p>
                )}

                {error && (
                    <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm sm:text-base lg:text-lg xl:text-sm text-rose-700">
                        {error}
                    </p>
                )}

                {!loading && !error && orders.length === 0 && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">
                        No orders found.
                    </p>
                )}

                {!loading && !error && orders.length > 0 && (
                    <div className="w-full flex flex-col border-t border-zinc-200">
                        {orders.map((order) => (
                            <OrderViewItem
                                key={order.id}
                                order={order}
                                onViewOrder={handleViewOrder}
                            />
                        ))}
                    </div>
                )}
            </main>

            {isFilterOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4"
                    onClick={() => setIsFilterOpen(false)}
                >
                    <div
                        className="w-full max-w-lg rounded-sm border border-zinc-200 bg-white p-6 shadow-lg"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-zinc-900">
                                Filter Orders
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsFilterOpen(false)}
                                className="text-sm text-zinc-400 hover:text-zinc-700 cursor-pointer"
                                aria-label="Close modal"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleApplyFilters} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-zinc-700">
                                    Status
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                >
                                    <option value="">All statuses</option>
                                    <option value="PENDING">PENDING</option>
                                    <option value="ACCEPTED">ACCEPTED</option>
                                    <option value="SHIPPED">SHIPPED</option>
                                    <option value="COMPLETED">COMPLETED</option>
                                    <option value="CANCELED">CANCELED</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Min Total
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={minTotalFilter}
                                        onChange={(e) => setMinTotalFilter(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Max Total
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={maxTotalFilter}
                                        onChange={(e) => setMaxTotalFilter(e.target.value)}
                                        placeholder="Any"
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Created at (From)
                                    </label>
                                    <input
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Created at (To)
                                    </label>
                                    <input
                                        type="date"
                                        value={toDate}
                                        onChange={(e) => setToDate(e.target.value)}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="rounded-sm border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                                >
                                    Reset
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-sm bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 cursor-pointer"
                                >
                                    Apply
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}