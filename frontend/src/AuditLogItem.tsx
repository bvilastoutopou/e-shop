export interface AuditLogEntry {
    id: number;
    tableName: string;
    actionType: string;
    description: string;
    createdAt: string;
}

interface AuditLogItemProps {
    log: AuditLogEntry;
}

function getActionBadgeStyle(actionType: string) {
    switch (actionType.toUpperCase()) {
        case "INSERT":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "UPDATE":
            return "bg-indigo-50 text-indigo-700 border-indigo-200";
        case "DELETE":
            return "bg-rose-50 text-rose-700 border-rose-200";
        default:
            return "bg-zinc-100 text-zinc-700 border-zinc-200";
    }
}

function formatTimestamp(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString();
}

export function AuditLogItem({ log }: AuditLogItemProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-6 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-zinc-200 last:border-b-0 bg-white hover:bg-zinc-50/80 transition">
            <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-sm bg-zinc-100 border border-zinc-200 px-2 py-0.5 text-xs font-semibold text-zinc-700">
                        {log.tableName}
                    </span>

                    <span
                        className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-semibold ${getActionBadgeStyle(
                            log.actionType
                        )}`}
                    >
                        {log.actionType}
                    </span>

                    <span className="text-xs font-medium text-zinc-400">
                        #{log.id}
                    </span>
                </div>

                <p className="text-sm text-zinc-800 break-words leading-snug">
                    {log.description}
                </p>
            </div>

            <time
                dateTime={log.createdAt}
                className="text-xs text-zinc-500 shrink-0 sm:pt-0.5 sm:text-right"
            >
                {formatTimestamp(log.createdAt)}
            </time>
        </div>
    );
}