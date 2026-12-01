import { useEffect, useState } from "react";
import { Navbar } from "./Navbar";
import { ProductCard, type ProductItem } from "./ProductCard";
import { useLocation, useNavigate } from "react-router-dom";

interface LocationState {
    initialQ?: string | null;
}

export function Results() {
    const navigate = useNavigate();
    const location = useLocation();

    const initialQ = ((location.state as LocationState | null)?.initialQ ?? "").trim();

    const [search, setSearch] = useState("");
    const [items, setItems] = useState<ProductItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cartCount, setCartCount] = useState<number | null>(null);

    useEffect(() => {
        setSearch(initialQ);

        if (!initialQ) {
            setItems([]);
            setError(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        async function fetchSearchResults() {
            try {
                setLoading(true);
                setError(null);

                const res = await fetch(
                    `http://localhost:8080/api/items/search?search=${encodeURIComponent(initialQ)}`,
                    {
                        credentials: "include",
                        signal: controller.signal,
                    }
                );

                if (!res.ok) {
                    throw new Error(`Search failed (${res.status})`);
                }

                const data: ProductItem[] = await res.json();
                setItems(data);
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setError((err as Error).message || "Unable to load search results.");
                }
            } finally {
                setLoading(false);
            }
        }

        fetchSearchResults();

        return () => controller.abort();
    }, [initialQ]);

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate("/results", {
            state: {
                initialQ: trimmed,
            },
        });
    }

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="pt-20 sm:pt-24 lg:pt-28 xl:pt-24 px-4 sm:px-6 lg:px-10 pb-24 max-w-7xl mx-auto">
                {loading && <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-600">Searching for "{initialQ}"...</p>}

                {!loading && error && <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm sm:text-base lg:text-lg xl:text-sm text-rose-700">{error}</p>}

                {!loading && !error && !initialQ && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">Type a product name in the search bar to get started.</p>
                )}

                {!loading && !error && initialQ && items.length === 0 && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">No items matched "{initialQ}".</p>
                )}

                {!loading && !error && items.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                        {items.map((item) => (
                            <ProductCard
                                key={item.id}
                                item={item}
                                clickable={true}
                                variant="customer"
                            />
                        ))}
                    </div>
                )}
            </main>

            <button
                type="button"
                aria-label="Shopping cart"
                className="fixed bottom-6 right-6 z-20 flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 xl:w-14 xl:h-14 text-white bg-gradient-to-br from-slate-800 via-indigo-700 to-indigo-600 hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
            >
                <div className="relative flex items-center justify-center">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-9 lg:h-9 xl:w-6 xl:h-6"
                    >
                        <circle cx="8" cy="21" r="1" />
                        <circle cx="19" cy="21" r="1" />
                        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                    </svg>

                    {cartCount != null && (
                        <span className="absolute -top-2 -right-2.5 flex items-center justify-center min-w-5 h-5 md:min-w-6 md:h-6 lg:min-w-7 lg:h-7 xl:min-w-5 xl:h-5 px-1 text-xs md:text-sm lg:text-base xl:text-xs font-bold text-indigo-900 bg-white rounded-full shadow-sm border border-zinc-200">
                            {cartCount}
                        </span>
                    )}
                </div>
            </button>
        </div>
    );
}