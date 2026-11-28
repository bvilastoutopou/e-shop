import { Link } from "react-router-dom";

export interface ProductItem {
    id: number;
    name: string;
    price: number;
    category: string;
    imageUrl: string | null;
    description?: string;
    stock?: number;
}

interface ProductCardProps {
    item: ProductItem;
    variant?: "customer" | "admin";
    clickable? : boolean
    onAddToCart?: (item: ProductItem) => void;
    onEdit?: (item: ProductItem) => void;
}

export function ProductCard({
    item,
    variant = "customer",
    clickable = false,
    onAddToCart,
    onEdit,
}: ProductCardProps) {
    return (
        <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-xl md:shadow-2xl border border-slate-100 flex flex-col">
            <div className="w-full h-52 sm:h-56 bg-slate-200 overflow-hidden flex items-center justify-center">
                {item.imageUrl ? (
                    <img
                        src={item.imageUrl}
                        alt={item.name || "Product"}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <span className="text-sm font-medium text-slate-500">placeholder</span>
                )}
            </div>

            <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                <div className="space-y-1.5">
                    {clickable ? (
                        <Link
                            to={`/items/${encodeURIComponent(item.name)}`}
                            state={{ item }}
                            className="relative inline-block text-lg md:text-xl font-bold text-slate-900 break-words transition-colors duration-200 hover:text-teal-700 cursor-pointer after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[2px] after:w-0 after:bg-gradient-to-r after:from-slate-500 after:via-teal-600 after:to-teal-700 after:rounded-full after:transition-all after:duration-300 after:ease-out hover:after:w-full"
                        >
                            {item.name}
                        </Link>
                    ) : (
                        <p className="text-lg md:text-xl font-bold text-slate-900 break-words">
                            {item.name}
                        </p>
                    )}
                    <p className="text-base md:text-lg font-medium text-slate-700">
                        {`${item.price ?? 0} $`}
                    </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                    <p className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-4 py-1.5 text-xs font-semibold text-white shadow-2xs truncate max-w-[9rem]">
                        {item.category?.trim() || "Random"}
                    </p>

                    {variant === "admin" ? (
                        <button
                            type="button"
                            onClick={() => onEdit?.(item)}
                            className="rounded-xl bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:from-slate-600 hover:via-teal-700 hover:to-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40 transition cursor-pointer"
                        >
                            Edit
                        </button>

                        
                    ) : (
                        <button
                            type="button"
                            onClick={() => onAddToCart?.(item)}
                            className="rounded-xl bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:from-slate-600 hover:via-teal-700 hover:to-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40 transition cursor-pointer"
                        >
                            Add to cart
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}