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
    clickable?: boolean;
    onViewItem?: (item: ProductItem) => void;
    onEdit?: (item: ProductItem) => void;
}

export function ProductCard({
    item,
    variant = "customer",
    clickable = false,
    onViewItem,
    onEdit,
}: ProductCardProps) {
    const itemPath = `/items/${encodeURIComponent(item.name)}`;
    const showOutOfStock = variant !== "admin" && item.stock === 0;

    return (
        <div
            className={
                clickable
                    ? "group w-full max-w-[15rem] sm:max-w-[16rem] bg-white rounded-md overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 border border-zinc-200 flex flex-col transition-all duration-200"
                    : "w-full max-w-sm bg-white rounded-md overflow-hidden shadow-md border border-zinc-200 flex flex-col"
            }
        >
            <div
                className={
                    clickable
                        ? "w-full h-32 sm:h-36 bg-zinc-100 overflow-hidden flex items-center justify-center"
                        : "w-full h-52 sm:h-56 bg-zinc-100 overflow-hidden flex items-center justify-center"
                }
            >
                {item.imageUrl ? (
                    <img
                        src={item.imageUrl}
                        alt={item.name || "Product"}
                        className={
                            clickable
                                ? "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                : "w-full h-full object-cover"
                        }
                    />
                ) : (
                    <span
                        className={
                            clickable
                                ? "text-xs sm:text-sm font-medium text-zinc-400"
                                : "text-sm font-medium text-zinc-400"
                        }
                    >
                        placeholder
                    </span>
                )}
            </div>

            <div
                className={
                    clickable
                        ? "p-3 flex flex-col gap-2.5 flex-1 justify-between"
                        : "p-5 flex flex-col gap-4 flex-1 justify-between"
                }
            >
                <div className={clickable ? "space-y-0.5" : "space-y-1.5"}>
                    {clickable ? (
                        <Link
                            to={itemPath}
                            state={{ item }}
                            className="relative inline-block text-sm sm:text-base font-bold text-zinc-900 line-clamp-1 break-words transition-colors duration-200 hover:text-indigo-700 cursor-pointer after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[2px] after:w-0 after:bg-gradient-to-r after:from-slate-800 after:via-indigo-700 after:to-indigo-600 after:rounded-full after:transition-all after:duration-300 after:ease-out hover:after:w-full"
                        >
                            {item.name}
                        </Link>
                    ) : (
                        <p className="text-lg md:text-xl font-bold text-zinc-900 break-words">
                            {item.name}
                        </p>
                    )}

                    <div className="flex items-center justify-between gap-2">
                        <p
                            className={
                                clickable
                                    ? "text-sm font-semibold text-zinc-700"
                                    : "text-base md:text-lg font-medium text-zinc-700"
                            }
                        >
                            {`${item.price ?? 0} $`}
                        </p>

                        {showOutOfStock && (
                            <span className="inline-flex items-center rounded-sm bg-rose-50 border border-rose-200 px-2 py-0.5 text-[11px] font-semibold text-rose-700 whitespace-nowrap">
                                Out of stock
                            </span>
                        )}

                        {variant === "admin" && typeof item.stock === "number" && (
                            <span className="text-xs font-medium text-zinc-500">
                                Stock: {item.stock}
                            </span>
                        )}
                    </div>
                </div>

                <div
                    className={
                        clickable
                            ? "flex items-center justify-between gap-2 pt-0.5"
                            : "flex items-center justify-between gap-3 pt-1"
                    }
                >
                    <p
                        className={
                            clickable
                                ? "inline-flex items-center justify-center rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white shadow-2xs truncate max-w-[5.5rem]"
                                : "inline-flex items-center justify-center rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs truncate max-w-[9rem]"
                        }
                    >
                        {item.category?.trim() || "Random"}
                    </p>

                    {variant === "admin" && onEdit ? (
                        <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className={
                                clickable
                                    ? "rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 active:scale-[0.98] transition cursor-pointer"
                                    : "rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 active:scale-[0.98] transition cursor-pointer"
                            }
                        >
                            Edit
                        </button>
                    ) : clickable ? (
                        <Link
                            to={itemPath}
                            state={{ item }}
                            onClick={() => onViewItem?.(item)}
                            className="rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 active:scale-[0.98] transition cursor-pointer"
                        >
                            View Item
                        </Link>
                    ) : (
                        <button
                            type="button"
                            className="rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs cursor-default"
                        >
                            View Item
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}