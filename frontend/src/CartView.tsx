import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import { CartItem, type CartItem as CartItemType } from "./CartItem";
import { CheckoutCard } from "./CheckOutCard";
import { useAuth } from "./AuthContext";

interface CartItemWithStock extends CartItemType {
    stock: number | null;
}

export function CartView() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [search, setSearch] = useState("");
    const [items, setItems] = useState<CartItemWithStock[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updatingName, setUpdatingName] = useState<string | null>(null);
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
                const mapped: CartItemWithStock[] = Array.isArray(data)
                    ? data.map((d) => {
                          const qty = Number(d.quantity);
                          const unitPrice = Number(d.priceAtPurchase);
                          const rawStock = d.stock ?? d.availableStock ?? d.itemStock;
                          const stock =
                              rawStock !== undefined && rawStock !== null && !Number.isNaN(Number(rawStock))
                                  ? Number(rawStock)
                                  : null;

                          return {
                              name: d.name,
                              unitPrice,
                              price: Math.round(unitPrice * qty * 100) / 100,
                              quantity: qty,
                              imageUrl: d.imageUrl ?? null,
                              stock,
                          };
                      })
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

    async function updateQuantity(targetItem: CartItemType, nextQuantity: number) {
        if (!user?.id || nextQuantity <= 0 || updatingName) return;

        try {
            setError(null);
            setUpdatingName(targetItem.name);

            const query = new URLSearchParams({
                userId: String(user.id),
                name: targetItem.name,
                quantity: String(nextQuantity),
            });

            const res = await fetch(
                `http://localhost:8080/api/cart/update/item?${query.toString()}`,
                {
                    method: "PUT",
                    credentials: "include",
                }
            );

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.error || `Request failed with status ${res.status}`);
            }

            const resolvedUnitPrice =
                targetItem.unitPrice ??
                (targetItem.quantity > 0 ? targetItem.price / targetItem.quantity : targetItem.price);

            setItems((prev) =>
                prev.map((item) =>
                    item.name === targetItem.name
                        ? {
                              ...item,
                              unitPrice: resolvedUnitPrice,
                              quantity: nextQuantity,
                              price: Math.round(resolvedUnitPrice * nextQuantity * 100) / 100,
                          }
                        : item
                )
            );
        } catch (err) {
            setError((err as Error).message || "Failed to update quantity");
        } finally {
            setUpdatingName(null);
        }
    }

    function handleIncrement(item: CartItemType) {
        updateQuantity(item, item.quantity + 1);
    }

    function handleDecrement(item: CartItemType) {
        if (item.quantity <= 1) return;
        updateQuantity(item, item.quantity - 1);
    }

    async function handleRemove(itemToRemove: CartItemType) {
        if (!user?.id) return;

        try {
            setError(null);
            setUpdatingName(itemToRemove.name);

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
        } finally {
            setUpdatingName(null);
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
                            {items.map((item) => {
                                const lowStock = item.stock !== null && item.quantity > item.stock;

                                return (
                                    <div key={item.name} className="relative">
                                        {lowStock && (
                                            <span className="inline-block mb-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                                                Not enough stock
                                            </span>
                                        )}
                                        <CartItem
                                            item={item}
                                            disabled={updatingName === item.name}
                                            onIncrement={handleIncrement}
                                            onDecrement={handleDecrement}
                                            onRemove={handleRemove}
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        <div className="w-full lg:w-1/2 flex justify-center shrink-0">
                            <CheckoutCard
                                totalPrice={totalPrice}
                                onCheckout={handleCheckout}
                                isCheckingOut={isCheckingOut}
                                disabled={!user?.id || items.length === 0 || updatingName !== null}
                                error={checkoutError}
                            />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}