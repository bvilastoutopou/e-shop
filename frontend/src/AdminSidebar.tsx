export type AdminSection = "items" | "orders" | "audit-logs" | "users";

interface AdminSidebarProps {
    activeSection?: AdminSection;
    onSelectSection?: (section: AdminSection) => void;
}

const NAV_ITEMS: { id: AdminSection; label: string }[] = [
    { id: "items", label: "Items" },
    { id: "orders", label: "Orders" },
    { id: "audit-logs", label: "Audit Logs" },
    { id: "users", label: "Users" },
];

export function AdminSidebar({
    activeSection = "items",
    onSelectSection,
}: AdminSidebarProps) {
    return (
        <aside className="w-56 sm:w-64 shrink-0 bg-white border-r border-zinc-200 px-3 py-6">
            <div className="px-3 mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Dashboard
                </span>
            </div>

            <nav aria-label="Admin sections" className="flex flex-col space-y-1">
                {NAV_ITEMS.map((tab) => {
                    const isActive = activeSection === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onSelectSection?.(tab.id)}
                            aria-current={isActive ? "page" : undefined}
                            className={`w-full flex items-center justify-between rounded-sm px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                                isActive
                                    ? "bg-indigo-50/90 text-indigo-700 font-semibold border border-indigo-200/70"
                                    : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 border border-transparent"
                            }`}
                        >
                            <span>{tab.label}</span>
                            {isActive && (
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                            )}
                        </button>
                    );
                })}
            </nav>
        </aside>
    );
}