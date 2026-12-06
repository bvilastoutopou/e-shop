import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import { CartItem, type CartItem as CartItemType } from "./CartItem";
import { CheckoutCard } from "./CheckOutCard";
import { useAuth } from "./AuthContext";

export function CartView() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [search, setSearch] = useState("");
    const [items, setItems] = useState<CartItemType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);

    useEffect(() => {
        if (!user?.id) {
            setLoading(false);
            setError("Please sign in to view your cart.");
            return;
        }

        const controller = new AbortController();

        async function loadItems() {
            try {
                setLoading(true);
                setError(null);

                const query = new URLSearchParams({
                    userId: String(user!.id),
                });

                const res = await fetch(
                    `http://localhost:8080/api/cart/get/all/item?${query.toString()}`,
                    {
                        credentials: "include",
                        signal: controller.signal,
                    }
                );

                if (!res.ok) {
                    throw new Error(`Request failed with status ${res.status}`);
                }

                const data = await res.json();
                const mapped: CartItemType[] = Array.isArray(data)
                    ? data.map((d) => ({
                          name: d.name,
                          price: Number(d.priceAtPurchase) * Number(d.quantity),
                          quantity: Number(d.quantity),
                          imageUrl: d.imageUrl ?? null,
                      }))
                    : [];

                setItems(mapped);
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setError((err as Error).message || "Failed to load items");
                }
            } finally {
                setLoading(false);
            }
        }

        loadItems();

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

    async function handleRemove(itemToRemove: CartItemType) {
        if (!user?.id) return;

        try {
            setError(null);

            const query = new URLSearchParams({
                userId: String(user.id),
                name: itemToRemove.name,
            });

            const res = await fetch(
                `http://localhost:8080/api/cart/delete/item?${query.toString()}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            setItems((prev) =>
                prev.filter((item) => item.name !== itemToRemove.name)
            );
        } catch (err) {
            setError((err as Error).message || "Failed to remove item");
        }
    }

    async function handleCheckout() {
        if (!user?.id || items.length === 0 || isCheckingOut) return;

        try {
            setCheckoutError(null);
            setIsCheckingOut(true);

            const query = new URLSearchParams({
                userId: String(user.id),
            });

            const res = await fetch(
                `http://localhost:8080/api/stripe/checkout-session?${query.toString()}`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            const data = await res.json().catch(() => ({}));

            if (!res.ok || !data.url) {
                throw new Error(data.error || `Checkout failed (${res.status})`);
            }

            window.location.assign(data.url);
        } catch (err) {
            setCheckoutError((err as Error).message || "Unable to start checkout");
            setIsCheckingOut(false);
        }
    }

    const totalPrice =
        Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) /
        100;

    return (
        <div className="min-h-screen bg-white text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="pt-20 sm:pt-24 lg:pt-28 xl:pt-24 px-4 sm:px-6 lg:px-10 pb-24 max-w-7xl mx-auto">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 mb-6">
                    Your Cart
                </h1>

                {loading && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-600">
                        Loading items...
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
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
                        <div className="w-full lg:w-1/2 flex flex-col">
                            {items.map((item) => (
                                <CartItem
                                    key={item.name}
                                    item={item}
                                    onRemove={handleRemove}
                                />
                            ))}
                        </div>

                        <div className="w-full lg:w-1/2 flex justify-center shrink-0">
                            <CheckoutCard
                                totalPrice={totalPrice}
                                onCheckout={handleCheckout}
                                isCheckingOut={isCheckingOut}
                                disabled={!user?.id || items.length === 0}
                                error={checkoutError}
                            />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}