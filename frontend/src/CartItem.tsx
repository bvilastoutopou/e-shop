export interface CartItem {
    name: string;
    price: number;
    unitPrice?: number;
    quantity: number;
    imageUrl: string | null;
}

interface CartItemProps {
    item: CartItem;
    editable?: boolean;
    disabled?: boolean;
    onIncrement?: (item: CartItem) => void;
    onDecrement?: (item: CartItem) => void;
    onRemove?: (item: CartItem) => void;
}

export function CartItem({
    item,
    editable = true,
    disabled = false,
    onIncrement,
    onDecrement,
    onRemove,
}: CartItemProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 py-3.5 border-b border-zinc-200 text-zinc-900">
            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                {item.imageUrl ? (
                    <img
                        src={item.imageUrl}
                        alt={item.name || "Product"}
                        className="w-20 h-14 sm:w-24 sm:h-16 rounded-sm object-cover shrink-0 bg-zinc-100"
                    />
                ) : null}
                <span className="text-sm sm:text-base font-medium text-zinc-800 break-words leading-snug">
                    {item.name}
                </span>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
                {editable ? (
                    <div className="inline-flex items-center justify-between min-w-[6.5rem] rounded-sm border border-zinc-300 bg-white px-2.5 py-1">
                        <button
                            type="button"
                            disabled={disabled || item.quantity <= 1}
                            onClick={() => onDecrement?.(item)}
                            className="px-1.5 text-base font-bold text-zinc-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                            -
                        </button>
                        <span className="px-2.5 text-sm font-bold text-zinc-900">
                            {item.quantity}
                        </span>
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onIncrement?.(item)}
                            className="px-1.5 text-base font-bold text-zinc-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                            +
                        </button>
                    </div>
                ) : (
                    <div className="inline-flex items-center justify-center rounded-sm border border-zinc-200 bg-zinc-50 px-3 py-1 text-sm font-semibold text-zinc-700">
                        Qty: {item.quantity}
                    </div>
                )}

                <div className="min-w-[3.75rem] text-right text-sm sm:text-base font-bold text-zinc-900">
                    {item.price} $
                </div>

                {editable ? (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onRemove?.(item)}
                        className="rounded-sm border border-rose-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-rose-700 hover:bg-rose-50 hover:border-rose-400 disabled:opacity-50 transition cursor-pointer whitespace-nowrap"
                    >
                        Remove
                    </button>
                ) : null}
            </div>
        </div>
    );
}