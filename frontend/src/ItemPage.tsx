import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Navbar } from "./Navbar";
import type { ProductItem } from "./ProductCard";

export function ItemPage() {
    const navigate = useNavigate();

    const { name } = useParams();
    const location = useLocation();
    const stateItem = (location.state as { item?: ProductItem } | null)?.item ?? null;

    const decodedName = name ? decodeURIComponent(name) : "";
    const [qty, setQty] = useState<number>(1);

    const item = stateItem;
    const stockCount = item?.stock ?? 0;
    const outOfStock = stockCount <= 0;

    const [search, setSearch] = useState("");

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
        <div className="min-h-screen bg-white text-slate-900 flex flex-col">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="mx-auto w-full max-w-7xl flex-1 flex items-center justify-center px-6 pt-32 md:pt-40 xl:pt-28 pb-16">
                {!item ? (
                    <p className="text-slate-600">
                        No item data found for {decodedName || "this item"}.
                    </p>
                ) : (
                    <div className="w-full flex flex-col xl:flex-row xl:items-center gap-8 xl:gap-14">
                        <div className="w-full xl:w-[54%] aspect-[16/10] bg-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                            {item.imageUrl ? (
                                <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-sm font-medium text-slate-500">
                                    placeholder
                                </span>
                            )}
                        </div>

                        <div className="flex-1 flex flex-col">
                            <div className="flex flex-wrap items-center gap-4">
                                <h1 className="text-3xl sm:text-4xl xl:text-5xl font-bold text-slate-900 tracking-tight break-words">
                                    {item.name}
                                </h1>
                                <span className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-2xs">
                                    {item.category?.trim() || "Random"}
                                </span>
                            </div>

                            <p className="mt-2 text-lg sm:text-xl font-semibold text-slate-700">
                                {`${item.price ?? 0} $`}
                            </p>

                            <p className="mt-3 text-sm sm:text-base font-semibold text-slate-800 leading-relaxed max-w-xl">
                                {item.description || "No description available."}
                            </p>

                            <div className="mt-4 flex flex-col xl:flex-row xl:items-center gap-4 xl:gap-6">
                                <div className="flex items-center gap-5">
                                    <span className="text-sm sm:text-base font-bold text-teal-800 whitespace-nowrap">
                                        {outOfStock ? "Out of stock" : `${stockCount} in stock`}
                                    </span>

                                    <div className="inline-flex items-center justify-between min-w-[7.5rem] border border-slate-300 bg-white px-3 py-2">
                                        <button
                                            type="button"
                                            disabled={outOfStock || qty <= 1}
                                            onClick={() => setQty((q) => Math.max(1, q - 1))}
                                            className="px-2 text-lg font-bold text-slate-900 disabled:opacity-40 cursor-pointer"
                                        >
                                            -
                                        </button>
                                        <span className="px-3 text-base font-bold text-slate-900">
                                            {outOfStock ? 0 : qty}
                                        </span>
                                        <button
                                            type="button"
                                            disabled={outOfStock || qty >= stockCount}
                                            onClick={() => setQty((q) => Math.min(stockCount, q + 1))}
                                            className="px-2 text-lg font-bold text-slate-900 disabled:opacity-40 cursor-pointer"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    disabled={outOfStock}
                                    className="w-fit rounded-xl bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-8 py-3 text-base font-semibold text-white shadow-sm hover:from-slate-600 hover:via-teal-700 hover:to-teal-800 disabled:opacity-50 transition cursor-pointer"
                                >
                                    Add to cart
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}