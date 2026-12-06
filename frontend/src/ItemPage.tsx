import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Navbar } from "./Navbar";
import type { ProductItem } from "./ProductCard";
import { useAuth } from "./AuthContext";

export function ItemPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { name } = useParams();
    const location = useLocation();
    const stateItem = (location.state as { item?: ProductItem } | null)?.item ?? null;

    const decodedName = name ? decodeURIComponent(name) : "";
    const [qty, setQty] = useState<number>(1);
    const [isIncart,setIsInCart] = useState(false);

    const item = stateItem;
    const stockCount = item?.stock ?? 0;
    const outOfStock = stockCount <= 0;

    const [search, setSearch] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [cartError, setCartError] = useState<string | null>(null);
    const [addedSuccess, setAddedSuccess] = useState(false);
    const [findCartError, setFindCartError] = useState<string | null>(null);

    useEffect(() => {
    if (!item) {
        setFindCartError("Item not given");
        return;
    }

    if (!user?.id) {
        setFindCartError("Please sign in to view item");
        return;
    }

    const controller = new AbortController();

    async function findInCard() {
        try {
            setFindCartError(null);

            const query = new URLSearchParams({
                userId: String(user!.id),
                itemId: String(item!.id),
            });

            const response = await fetch(
                `http://localhost:8080/api/cart/exists/item?${query.toString()}`,
                {
                    credentials: "include",
                    signal: controller.signal,
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setFindCartError(data.error || "Could not check if item is already in the cart");
                return;
            }
            if(Number(data.quantity)!=0){
                setIsInCart(true);
                setQty(Number(data.quantity));
            }else{
                setIsInCart(false);
            }
            
        } catch (err) {
            if ((err as Error).name !== "AbortError") {
                setFindCartError("Network error while checking if the item is already in the cart");
            }
        }
    }

    findInCard();

    return () => controller.abort();
}, [item, user?.id]);

    const handleAddToCart = async () => {
        if (!item || outOfStock || isAdding) return;

        if (!user?.id) {
            setCartError("Please sign in to add items to your cart");
            return;
        }

        setIsAdding(true);
        setCartError(null);
        setAddedSuccess(false);

        try {
            const response = await fetch("http://localhost:8080/api/cart/add/item", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    userId: Number(user.id),
                    itemId: item.id,
                    quantity: qty,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                setCartError(data.error || "Could not add item to cart");
                return;
            }

            setAddedSuccess(true);
            setIsInCart(true);
        } catch {
            setCartError("Network error while adding item to cart");
        } finally {
            setIsAdding(false);
        }
    };

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate(`/results`, {
            state: {
                initialQ: trimmed,
            },
        });
    }

    return (
        <div className="min-h-screen bg-white text-zinc-900 flex flex-col">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="mx-auto w-full max-w-7xl flex-1 flex items-center justify-center px-6 pt-24 sm:pt-28 md:pt-32 lg:pt-36 xl:pt-24 pb-16">
                {!item ? (
                    <p className="text-zinc-600">
                        No item data found for {decodedName || "this item"}.
                    </p>
                ) : (
                    <div className="w-full flex flex-col xl:flex-row xl:items-center gap-8 xl:gap-14">
                        <div className="w-full xl:w-[54%] aspect-[16/10] rounded-sm bg-zinc-200 overflow-hidden flex items-center justify-center shrink-0">
                            {item.imageUrl ? (
                                <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-sm font-medium text-zinc-500">
                                    placeholder
                                </span>
                            )}
                        </div>

                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-wrap items-center gap-4">
                                <h1 className="text-3xl sm:text-4xl xl:text-5xl font-bold text-zinc-900 tracking-tight break-words">
                                    {item.name}
                                </h1>
                                <span className="inline-flex items-center justify-center rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-4 py-1 text-xs sm:text-sm font-semibold text-white shadow-2xs">
                                    {item.category?.trim() || "Random"}
                                </span>
                            </div>

                            <p className="mt-3 text-sm sm:text-base font-medium text-zinc-700 leading-relaxed max-w-xl">
                                {item.description || "No description available."}
                            </p>

                            <p className="mt-2 text-lg sm:text-xl font-semibold text-zinc-700">
                                {`${item.price ?? 0} $`}
                            </p>

                            <div className="mt-5 flex flex-col xl:flex-row xl:items-center gap-4 xl:gap-6">
                                <div className="flex items-center gap-4">
                                    <span className="inline-flex items-center justify-center rounded-sm bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs sm:text-sm font-bold text-indigo-800 whitespace-nowrap">
                                        {outOfStock ? "Out of stock" : `${stockCount} in stock`}
                                    </span>

                                    <fieldset
                                        disabled={outOfStock || isIncart}
                                        className="inline-flex items-center justify-between min-w-[7.5rem] rounded-sm border border-zinc-300 bg-white px-3 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <button
                                            type="button"
                                            disabled={outOfStock || isIncart || qty <= 1}
                                            onClick={() => setQty((q) => Math.max(1, q - 1))}
                                            className="px-2 text-lg font-bold text-zinc-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                        >
                                            -
                                        </button>
                                        <span className="px-3 text-base font-bold text-zinc-900">
                                            {outOfStock ? 0 : qty}
                                        </span>
                                        <button
                                            type="button"
                                            disabled={outOfStock || isIncart || qty >= stockCount}
                                            onClick={() => setQty((q) => Math.min(stockCount, q + 1))}
                                            className="px-2 text-lg font-bold text-zinc-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                        >
                                            +
                                        </button>
                                    </fieldset>
                                </div>

                                {isIncart ? (
                                    <button
                                        type="button"
                                        onClick={() => {}}
                                        className="w-fit rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 px-7 py-2.5 text-sm sm:text-base font-semibold text-white shadow-xs disabled:opacity-50 transition cursor-pointer"
                                    >
                                        Remove from cart
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={outOfStock || isAdding}
                                        className="w-fit rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 px-7 py-2.5 text-sm sm:text-base font-semibold text-white shadow-xs disabled:opacity-50 transition cursor-pointer"
                                        onClick={handleAddToCart}
                                    >
                                        {isAdding ? "Adding..." : "Add to cart"}
                                    </button>
                                )}
                            </div>

                            {findCartError && (
                                <p className="mt-2.5 text-sm font-medium text-red-600">
                                    {findCartError}
                                </p>
                            )}
                            {cartError && (
                                <p className="mt-2.5 text-sm font-medium text-red-600">
                                    {cartError}
                                </p>
                            )}
                            {addedSuccess && !cartError && (
                                <p className="mt-2.5 text-sm font-medium text-emerald-700">
                                    Added {qty} to your cart.
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}