import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Navbar } from "./Navbar";
import { CartItem, type CartItem as CartItemType } from "./CartItem";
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

interface OrderFullDetails {
    orderId: number;
    status: string;
    totalPrice: number;
    createdAt: string;
    customerEmail?: string | null;
    billing?: AddressData | null;
}

function getNextStatusLabel(status?: string): string | null {
    switch ((status ?? "").toUpperCase()) {
        case "PENDING":
            return "Accept Order";
        case "ACCEPTED":
            return "Mark Shipped";
        case "SHIPPED":
            return "Mark Completed";
        default:
            return null;
    }
}

function getNextOrderStatus(status?: string): string {
    switch ((status ?? "").toUpperCase()) {
        case "PENDING":
            return "ACCEPTED";
        case "ACCEPTED":
            return "SHIPPED";
        case "SHIPPED":
            return "COMPLETED";
        default:
            return status ?? "";
    }
}

function canCancelOrder(status?: string, isAdmin?: boolean): boolean {
    const normalized = (status ?? "").toUpperCase();
    if (!normalized || normalized === "CART" || normalized === "COMPLETED" || normalized === "CANCELED") {
        return false;
    }
    if (normalized === "SHIPPED") {
        return Boolean(isAdmin);
    }
    return true;
}

export function OrderItemView() {
    const navigate = useNavigate();
    const { orderId } = useParams<{ orderId: string }>();
    const { user } = useAuth();

    const [search, setSearch] = useState("");
    const [items, setItems] = useState<CartItemType[]>([]);
    const [orderInfo, setOrderInfo] = useState<OrderFullDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [cancelingOrder, setCancelingOrder] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [itemNameFilter, setItemNameFilter] = useState("");
    const [minQuantityFilter, setMinQuantityFilter] = useState("");
    const [minAmountFilter, setMinAmountFilter] = useState("");
    const [maxAmountFilter, setMaxAmountFilter] = useState("");

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";
    const nextStatusLabel = getNextStatusLabel(orderInfo?.status);
    const cancelAllowed = canCancelOrder(orderInfo?.status, isAdmin);

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            if (
                itemNameFilter.trim() &&
                !String(item.name ?? "")
                    .toLowerCase()
                    .includes(itemNameFilter.trim().toLowerCase())
            ) {
                return false;
            }
            if (minQuantityFilter.trim() && Number(item.quantity) < Number(minQuantityFilter)) {
                return false;
            }
            if (minAmountFilter.trim() && Number(item.price) < Number(minAmountFilter)) {
                return false;
            }
            if (maxAmountFilter.trim() && Number(item.price) > Number(maxAmountFilter)) {
                return false;
            }
            return true;
        });
    }, [items, itemNameFilter, minQuantityFilter, minAmountFilter, maxAmountFilter]);

    useEffect(() => {
        if (!user?.id) {
            setLoading(false);
            setError("Please sign in to view order items.");
            return;
        }

        if (!orderId) {
            setLoading(false);
            setError("Order ID is missing.");
            return;
        }

        const controller = new AbortController();

        async function loadOrder() {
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

                const mappedItems: CartItemType[] = Array.isArray(data.items)
                    ? data.items.map((d: any) => ({
                          name: d.name,
                          price: Number(d.priceAtPurchase ?? d.price) * Number(d.quantity),
                          quantity: Number(d.quantity),
                          imageUrl: d.imageUrl ?? null,
                      }))
                    : [];

                setItems(mappedItems);
                setOrderInfo({
                    orderId: Number(data.orderId ?? orderId),
                    status: String(data.status ?? ""),
                    totalPrice: Number(data.totalPrice ?? 0),
                    createdAt: data.createdAt ? String(data.createdAt) : "",
                    customerEmail: data.contactInfo?.customerEmail ?? null,
                    billing: data.contactInfo?.billing ?? null,
                });
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setError((err as Error).message || "Failed to load order");
                }
            } finally {
                setLoading(false);
            }
        }

        loadOrder();

        return () => controller.abort();
    }, [user?.id, orderId]);

    async function handleChangeStatus() {
        if (!orderInfo?.orderId || updatingStatus || cancelingOrder) return;

        try {
            setUpdatingStatus(true);
            setError(null);

            const res = await fetch(
                `http://localhost:8080/api/orders/admin/${orderInfo.orderId}/status`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || `Request failed with status ${res.status}`);
            }

            const updatedStatus = data.status ?? getNextOrderStatus(orderInfo.status);
            setOrderInfo((prev) => (prev ? { ...prev, status: updatedStatus } : prev));
        } catch (err) {
            setError((err as Error).message || "Failed to update order status");
        } finally {
            setUpdatingStatus(false);
        }
    }

    async function handleCancelOrder() {
        if (!orderInfo?.orderId || !user?.id || cancelingOrder || updatingStatus || !cancelAllowed) {
            return;
        }

        try {
            setCancelingOrder(true);
            setError(null);

            const res = await fetch(
                `http://localhost:8080/api/orders/${orderInfo.orderId}/cancel?userId=${user.id}`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || `Request failed with status ${res.status}`);
            }

            setOrderInfo((prev) =>
                prev ? { ...prev, status: String(data.status ?? "CANCELED") } : prev
            );
        } catch (err) {
            setError((err as Error).message || "Failed to cancel order");
        } finally {
            setCancelingOrder(false);
        }
    }

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate(`/results`, {
            state: {
                initialQ: trimmed,
            },
        });
    }

    function handleResetFilters() {
        setItemNameFilter("");
        setMinQuantityFilter("");
        setMinAmountFilter("");
        setMaxAmountFilter("");
        setIsFilterOpen(false);
    }

    function handleApplyFilters(e: React.FormEvent) {
        e.preventDefault();
        setIsFilterOpen(false);
    }

    return (
        <div className="min-h-screen bg-white text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="pt-20 sm:pt-24 lg:pt-28 xl:pt-24 px-4 sm:px-6 lg:px-10 pb-24 max-w-7xl mx-auto">
                <div className="flex items-start justify-between gap-4 mb-6">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
                        Order #{orderInfo?.orderId ?? orderId}
                    </h1>

                    {!loading && !error && items.length > 0 && (
                        <div className="flex flex-col items-end gap-2">
                            <span className="text-xs sm:text-sm font-medium text-zinc-500">
                                {filteredItems.length}{" "}
                                {filteredItems.length === 1 ? "item" : "items"}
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
                        Loading order items...
                    </p>
                )}

                {error && (
                    <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm sm:text-base lg:text-lg xl:text-sm text-rose-700">
                        {error}
                    </p>
                )}

                {!loading && !error && items.length === 0 && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">
                        No items found.
                    </p>
                )}

                {!loading && !error && items.length > 0 && (
                    <div className="flex flex-col lg:flex-row items-start justify-between gap-8 lg:gap-12">
                        <div className="w-full lg:w-1/2 flex flex-col">
                            {filteredItems.length === 0 ? (
                                <p className="text-sm text-zinc-500 py-4">
                                    No matching items in this order.
                                </p>
                            ) : (
                                filteredItems.map((item, idx) => (
                                    <CartItem
                                        key={`${item.name}-${idx}`}
                                        item={item}
                                        editable={false}
                                    />
                                ))
                            )}
                        </div>

                        <div className="w-full lg:w-1/2 flex justify-center shrink-0">
                            <div className="w-full max-w-md rounded-sm border border-zinc-200 bg-white p-6 space-y-5">
                                <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                                    <div>
                                        <p className="text-sm font-bold text-zinc-900">
                                            Status: {orderInfo?.status}
                                        </p>
                                        {orderInfo?.createdAt && (
                                            <p className="text-xs text-zinc-500 mt-0.5">
                                                {new Date(orderInfo.createdAt).toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-base font-bold text-zinc-900">
                                        Total: {orderInfo?.totalPrice ?? 0} $
                                    </p>
                                </div>

                                {isAdmin && orderInfo && (
                                    <div className="flex items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                                            Status Action
                                        </span>
                                        <button
                                            type="button"
                                            disabled={!nextStatusLabel || updatingStatus || cancelingOrder}
                                            onClick={handleChangeStatus}
                                            className="rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer whitespace-nowrap"
                                        >
                                            {updatingStatus ? "Updating..." : nextStatusLabel ?? "Final Status"}
                                        </button>
                                    </div>
                                )}

                                {orderInfo && (
                                    <div className="flex items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                                            Order Cancellation
                                        </span>
                                        <button
                                            type="button"
                                            disabled={!cancelAllowed || cancelingOrder || updatingStatus}
                                            onClick={handleCancelOrder}
                                            className="rounded-sm border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 shadow-2xs hover:bg-rose-50 hover:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer whitespace-nowrap"
                                        >
                                            {cancelingOrder ? "Canceling..." : "Cancel Order"}
                                        </button>
                                    </div>
                                )}

                                <div className="space-y-1 text-sm text-zinc-700">
                                    <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                                        Billing Information
                                    </h2>
                                    {orderInfo?.billing?.name && (
                                        <p className="font-semibold text-zinc-900">
                                            {orderInfo.billing.name}
                                        </p>
                                    )}
                                    {orderInfo?.customerEmail && <p>{orderInfo.customerEmail}</p>}
                                    {orderInfo?.billing?.phone && <p>{orderInfo.billing.phone}</p>}
                                    {orderInfo?.billing?.line1 && <p>{orderInfo.billing.line1}</p>}
                                    {orderInfo?.billing?.line2 && <p>{orderInfo.billing.line2}</p>}
                                    {(orderInfo?.billing?.city ||
                                        orderInfo?.billing?.state ||
                                        orderInfo?.billing?.postalCode) && (
                                        <p>
                                            {[
                                                orderInfo?.billing?.city,
                                                orderInfo?.billing?.state,
                                                orderInfo?.billing?.postalCode,
                                            ]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </p>
                                    )}
                                    {orderInfo?.billing?.country && <p>{orderInfo.billing.country}</p>}
                                </div>
                            </div>
                        </div>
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
                                Filter Order Items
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
                                    Item Name
                                </label>
                                <input
                                    type="text"
                                    value={itemNameFilter}
                                    onChange={(e) => setItemNameFilter(e.target.value)}
                                    placeholder="Search item name..."
                                    className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-zinc-700">
                                    Min Quantity
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={minQuantityFilter}
                                    onChange={(e) => setMinQuantityFilter(e.target.value)}
                                    placeholder="Any"
                                    className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Min Line Total ($)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={minAmountFilter}
                                        onChange={(e) => setMinAmountFilter(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Max Line Total ($)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={maxAmountFilter}
                                        onChange={(e) => setMaxAmountFilter(e.target.value)}
                                        placeholder="Any"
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