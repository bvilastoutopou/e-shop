export type OrderStatus =
    | "PENDING"
    | "ACCEPTED"
    | "SHIPPED"
    | "COMPLETED"
    | "CANCELED"
    | string;

export interface OrderItemSummary {
    id: number;
    totalPrice: number;
    status: OrderStatus;
    createdAt: string;
    username?: string | null;
}

interface OrderViewItemProps {
    order: OrderItemSummary;
    onViewOrder?: (order: OrderItemSummary) => void;
    showUsername?: boolean;
}

function formatStatusBadge(status: OrderStatus): string {
    switch (status) {
        case "COMPLETED":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "SHIPPED":
        case "ACCEPTED":
            return "bg-sky-50 text-sky-700 border-sky-200";
        case "PENDING":
            return "bg-amber-50 text-amber-800 border-amber-200";
        case "CANCELED":
            return "bg-rose-50 text-rose-700 border-rose-200";
        default:
            return "bg-zinc-100 text-zinc-700 border-zinc-200";
    }
}

function formatCreatedAt(value: string): string {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleString();
}

export function OrderViewItem({
    order,
    onViewOrder,
    showUsername = false,
}: OrderViewItemProps) {
    const displayUsername = showUsername || Boolean(order.username);

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 py-4 border-b border-zinc-200 text-zinc-900">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 flex-1 min-w-0">
                <div className="min-w-[5rem]">
                    <span className="block text-xs uppercase tracking-wider text-zinc-500">
                        Order
                    </span>
                    <span className="text-sm sm:text-base font-bold text-zinc-900">
                        #{order.id}
                    </span>
                </div>

                {displayUsername && (
                    <div className="min-w-[7rem]">
                        <span className="block text-xs uppercase tracking-wider text-zinc-500">
                            User
                        </span>
                        <span className="text-sm font-semibold text-zinc-800">
                            {order.username || "—"}
                        </span>
                    </div>
                )}

                <div className="min-w-[8rem]">
                    <span className="block text-xs uppercase tracking-wider text-zinc-500">
                        Created At
                    </span>
                    <span className="text-sm text-zinc-800">
                        {formatCreatedAt(order.createdAt)}
                    </span>
                </div>

                <div>
                    <span className="block text-xs uppercase tracking-wider text-zinc-500 mb-0.5">
                        Status
                    </span>
                    <span
                        className={`inline-block rounded-sm border px-2.5 py-0.5 text-xs font-semibold ${formatStatusBadge(
                            order.status
                        )}`}
                    >
                        {order.status}
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 shrink-0">
                <div className="min-w-[5rem] text-left sm:text-right text-sm sm:text-base font-bold text-zinc-900">
                    {Number(order.totalPrice).toFixed(2)} $
                </div>

                <button
                    type="button"
                    onClick={() => onViewOrder?.(order)}
                    className="rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
                >
                    View Order
                </button>
            </div>
        </div>
    );
}