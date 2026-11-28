import { useEffect, useState } from "react";
import { ProductCard, type ProductItem } from "./ProductCard"; // adjust path if needed
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";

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

    const filteredItems = items.filter((item) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            item.name.toLowerCase().includes(q)
        );
    });

    function handleEdit(item: ProductItem) {
        navigate(`/admin/manage/items`, {
            state: {
                mode: "edit",
                initialItem: item,
            },
        });
    }

    

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar
            search={search}
            setSearch={setSearch}
            onSearch={() => {}}
            />

            <main className="pt-32 md:pt-40 xl:pt-28 px-6 pb-24">
                {loading && <p className="text-slate-600">Loading items...</p>}
                {error && <p className="text-red-600">{error}</p>}

                {!loading && !error && filteredItems.length === 0 && (
                    <p className="text-slate-500">No items found.</p>
                )}

                {!loading && !error && filteredItems.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredItems.map((item) => (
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

            <Link to="/admin/manage/items" state={{ mode: "add", initialItem: null }} className="fixed md:w-30 md:text-5xl flex items-center justify-center md:h-30 text-2xl xl:text-2xl bottom-6 right-6 z-20 w-18 h-18 xl:w-14 xl:h-14 text-white bg-gradient-to-br from-teal-400 via-teal-600 to-teal-800 rounded-full">
                <div>+</div>
            </Link>
        </div>
    );
}