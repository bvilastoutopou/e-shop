import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import { OrderViewItem, type OrderItemSummary } from "./OrderViewItem";
import { useAuth } from "./AuthContext";

export function OrdersView() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [search, setSearch] = useState("");
    const [orders, setOrders] = useState<OrderItemSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user?.id) {
            setLoading(false);
            setError("Please sign in to view your orders.");
            return;
        }

        const controller = new AbortController();

        async function loadOrders() {
            try {
                setLoading(true);
                setError(null);

                const query = new URLSearchParams({
                    userId: String(user!.id),
                });

                const res = await fetch(
                    `http://localhost:8080/api/order/get/all?${query.toString()}`,
                    {
                        credentials: "include",
                        signal: controller.signal,
                    }
                );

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
        }

        loadOrders();

        return () => controller.abort();
    }, [user?.id]);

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
       
        console.log("View order:", order.id);
    }

    return (
        <div className="min-h-screen bg-white text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="pt-20 sm:pt-24 lg:pt-28 xl:pt-24 px-4 sm:px-6 lg:px-10 pb-24 max-w-7xl mx-auto">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 mb-6">
                    Your Orders
                </h1>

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
        </div>
    );
}