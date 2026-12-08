import { useCallback, useEffect, useState } from "react";
import { Navbar } from "./Navbar";
import { ProductCard, type ProductItem } from "./ProductCard";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

interface LocationState {
    initialQ?: string | null;
}

interface ItemFilterValues {
    search: string;
    category: string;
    minPrice: string;
    maxPrice: string;
    minStock: string;
}

export function Results() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";
    const initialQ = ((location.state as LocationState | null)?.initialQ ?? "").trim();

    const [search, setSearch] = useState("");
    const [activeQuery, setActiveQuery] = useState("");
    const [items, setItems] = useState<ProductItem[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState("");
    const [minPriceFilter, setMinPriceFilter] = useState("");
    const [maxPriceFilter, setMaxPriceFilter] = useState("");
    const [minStockFilter, setMinStockFilter] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadCategories() {
            try {
                const res = await fetch("http://localhost:8080/api/categories", {
                    credentials: "include",
                    signal: controller.signal,
                });
                if (!res.ok) return;
                const data = await res.json();
                if (Array.isArray(data)) {
                    const names = data
                        .map((c: any) => (typeof c === "string" ? c : c?.name))
                        .filter((n: any): n is string => Boolean(n && String(n).trim()));
                    setCategories(Array.from(new Set(names)));
                }
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    // ignore category dropdown load error
                }
            }
        }

        loadCategories();
        return () => controller.abort();
    }, []);

    const fetchResults = useCallback(async (filters: ItemFilterValues, signal?: AbortSignal) => {
        const trimmedSearch = filters.search.trim();
        const filterParams = new URLSearchParams();
        if (filters.category.trim()) filterParams.set("category", filters.category.trim());
        if (filters.minPrice.trim()) filterParams.set("minPrice", filters.minPrice.trim());
        if (filters.maxPrice.trim()) filterParams.set("maxPrice", filters.maxPrice.trim());
        if (filters.minStock.trim()) filterParams.set("minStock", filters.minStock.trim());

        const hasExtraFilters = filterParams.toString().length > 0;

        if (!trimmedSearch && !hasExtraFilters) {
            setItems([]);
            setError(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            let url = "";
            if (hasExtraFilters) {
                const params = new URLSearchParams(filterParams);
                if (trimmedSearch) params.set("search", trimmedSearch);
                url = `http://localhost:8080/api/items/filter?${params.toString()}`;
            } else {
                const params = new URLSearchParams({ search: trimmedSearch });
                url = `http://localhost:8080/api/items/search?${params.toString()}`;
            }

            const res = await fetch(url, {
                credentials: "include",
                signal,
            });

            if (!res.ok) {
                throw new Error(`Search failed (${res.status})`);
            }

            const data: ProductItem[] = await res.json();
            setItems(Array.isArray(data) ? data : []);
        } catch (err) {
            if ((err as Error).name !== "AbortError") {
                setError((err as Error).message || "Unable to load search results.");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        setSearch(initialQ);
        setActiveQuery(initialQ);

        if (!initialQ && !categoryFilter && !minPriceFilter && !maxPriceFilter && !minStockFilter) {
            setItems([]);
            setError(null);
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        fetchResults(
            {
                search: initialQ,
                category: categoryFilter,
                minPrice: minPriceFilter,
                maxPrice: maxPriceFilter,
                minStock: minStockFilter,
            },
            controller.signal
        );

        return () => controller.abort();
    }, [initialQ]);

    function handleSearch() {
        const trimmed = search.trim();
        setActiveQuery(trimmed);

        fetchResults({
            search: trimmed,
            category: categoryFilter,
            minPrice: minPriceFilter,
            maxPrice: maxPriceFilter,
            minStock: minStockFilter,
        });

        navigate("/results", {
            state: {
                initialQ: trimmed,
            },
        });
    }

    async function handleResetFilters() {
        setCategoryFilter("");
        setMinPriceFilter("");
        setMaxPriceFilter("");
        setMinStockFilter("");
        setIsFilterOpen(false);

        await fetchResults({
            search: activeQuery,
            category: "",
            minPrice: "",
            maxPrice: "",
            minStock: "",
        });
    }

    async function handleApplyFilters() {
        setIsFilterOpen(false);

        await fetchResults({
            search: activeQuery,
            category: categoryFilter,
            minPrice: minPriceFilter,
            maxPrice: maxPriceFilter,
            minStock: minStockFilter,
        });
    }

    const hasAnyCriteria = Boolean(
        activeQuery ||
            categoryFilter.trim() ||
            minPriceFilter.trim() ||
            maxPriceFilter.trim() ||
            minStockFilter.trim()
    );

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="pt-20 sm:pt-24 lg:pt-28 xl:pt-24 px-4 sm:px-6 lg:px-10 pb-24 max-w-7xl mx-auto">
                <div className="mb-6 flex items-start justify-between gap-4">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                        {activeQuery ? `Results for "${activeQuery}"` : "Products"}
                    </h1>

                    {!loading && !error && (
                        <div className="flex flex-col items-end gap-2">
                            {hasAnyCriteria && (
                                <span className="text-xs sm:text-sm font-medium text-zinc-500">
                                    {items.length} {items.length === 1 ? "item" : "items"}
                                </span>
                            )}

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
                        {activeQuery ? `Searching for "${activeQuery}"...` : "Loading items..."}
                    </p>
                )}

                {!loading && error && (
                    <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm sm:text-base lg:text-lg xl:text-sm text-rose-700">
                        {error}
                    </p>
                )}

                {!loading && !error && !hasAnyCriteria && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">
                        Type a product name in the search bar or use filters to get started.
                    </p>
                )}

                {!loading && !error && hasAnyCriteria && items.length === 0 && (
                    <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">
                        No items matched your criteria.
                    </p>
                )}

                {!loading && !error && items.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                        {items.map((item) => (
                            <ProductCard
                                key={item.id}
                                item={item}
                                clickable={true}
                                variant={isAdmin ? "admin" : "customer"}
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
                                Filter Products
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

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleApplyFilters();
                            }}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-1 block text-xs font-medium text-zinc-700">
                                    Category
                                </label>
                                {categories.length > 0 ? (
                                    <select
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    >
                                        <option value="">All categories</option>
                                        {categories.map((catName) => (
                                            <option key={catName} value={catName}>
                                                {catName}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        type="text"
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                        placeholder="Category name..."
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-zinc-700">
                                    Min Stock
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={minStockFilter}
                                    onChange={(e) => setMinStockFilter(e.target.value)}
                                    placeholder="Any stock"
                                    className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Min Price ($)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={minPriceFilter}
                                        onChange={(e) => setMinPriceFilter(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Max Price ($)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={maxPriceFilter}
                                        onChange={(e) => setMaxPriceFilter(e.target.value)}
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

            {!isAdmin && (
                <button
                    type="button"
                    aria-label="Shopping cart"
                    onClick={() => navigate("/cart")}
                    className="fixed bottom-6 right-6 z-20 flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 xl:w-14 xl:h-14 text-white bg-gradient-to-br from-slate-800 via-indigo-700 to-indigo-600 hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                >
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
                </button>
            )}
        </div>
    );
}