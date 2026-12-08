import { useEffect, useState } from "react";
import { ProductCard, type ProductItem } from "./ProductCard"; // adjust path if needed
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import { AdminSidebar, type AdminSection } from "./AdminSidebar";

export function AdminDashboard() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [items, setItems] = useState<ProductItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        async function loadItems() {
            try {
                setLoading(true);
                setError(null);

                const res = await fetch("http://localhost:8080/api/items", {
                    credentials: "include",
                    signal: controller.signal,
                });

                if (!res.ok) {
                    throw new Error(`Request failed with status ${res.status}`);
                }

                const data: ProductItem[] = await res.json();
                setItems(data);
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
    }, []);

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate(`/results`, {
            state: {
                initialQ: trimmed,
            },
        });
    }

    function handleEdit(item: ProductItem) {
        navigate(`/admin/manage/items`, {
            state: {
                mode: "edit",
                initialItem: item,
            },
        });
    }

    function handleSelectSection(section: AdminSection) {
        if (section === "items") {
            navigate("/admin/dashboard/items");
        } else if (section === "orders") {
            navigate("/admin/dashboard/orders");
        } else if (section === "audit-logs") {
            navigate("/admin/dashboard/logs");
        } else if (section === "users") {
            navigate("/admin/dashboard/users");
        }
    }

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <div className="pt-16 flex min-h-screen">
                <AdminSidebar
                    activeSection="items"
                    onSelectSection={handleSelectSection}
                />

                <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24 max-w-7xl mx-auto">
                    <div className="mb-6">
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                            Items
                        </h1>
                    </div>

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
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                            {items.map((item) => (
                                <ProductCard
                                    key={item.id}
                                    item={item}
                                    clickable={true}
                                    variant="admin"
                                    onEdit={handleEdit}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>

            <Link
                to="/admin/manage/items"
                state={{ mode: "add", initialItem: null }}
                className="fixed bottom-6 right-6 z-20 flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 xl:w-14 xl:h-14 text-2xl sm:text-3xl lg:text-4xl xl:text-2xl font-medium text-white bg-gradient-to-br from-slate-800 via-indigo-700 to-indigo-600 hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
            >
                <div>+</div>
            </Link>
        </div>
    );
}