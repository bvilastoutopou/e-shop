export interface AdminUserItem {
    id: number;
    username: string;
    email?: string;
    role: string;
}

interface UserRowItemProps {
    user: AdminUserItem;
}

export function UserRowItem({ user }: UserRowItemProps) {
    const isAdmin = user.role.toUpperCase() === "ADMIN";

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 hover:bg-zinc-50/70 transition">
            <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm sm:text-base font-semibold text-zinc-900 truncate">
                        {user.username}
                    </span>
                    <span
                        className={`inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-semibold ${
                            isAdmin
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200/80"
                                : "bg-zinc-100 text-zinc-700 border border-zinc-200"
                        }`}
                    >
                        {user.role}
                    </span>
                </div>
                {user.email && (
                    <p className="text-xs sm:text-sm text-zinc-500 truncate">
                        {user.email}
                    </p>
                )}
            </div>
        </div>
    );
}