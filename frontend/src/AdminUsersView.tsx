import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import { AdminSidebar, type AdminSection } from "./AdminSidebar";
import { UserRowItem, type AdminUserItem } from "./UserRowItem";

interface UserFilterValues {
    email: string;
    username: string;
    role: string;
    fromDate: string;
    toDate: string;
}

export function AdminUsersView() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [users, setUsers] = useState<AdminUserItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [emailFilter, setEmailFilter] = useState("");
    const [usernameFilter, setUsernameFilter] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const fetchUsers = useCallback(async (filters: UserFilterValues, signal?: AbortSignal) => {
        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams();
            if (filters.email.trim()) params.set("email", filters.email.trim());
            if (filters.username.trim()) params.set("username", filters.username.trim());
            if (filters.role.trim()) params.set("role", filters.role.trim());
            if (filters.fromDate) params.set("fromDate", filters.fromDate);
            if (filters.toDate) params.set("toDate", filters.toDate);

            const queryString = params.toString();
            const hasFilters = queryString.length > 0;
            const url = hasFilters
                ? `http://localhost:8080/api/admin/users/filter?${queryString}`
                : "http://localhost:8080/api/admin/users";

            const res = await fetch(url, {
                credentials: "include",
                signal,
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || `Request failed with status ${res.status}`);
            }

            const mapped: AdminUserItem[] = Array.isArray(data)
                ? data.map((u: any) => ({
                      id: Number(u.id),
                      username: String(u.username ?? u.userName ?? ""),
                      email: u.email ? String(u.email) : undefined,
                      role: String(u.role ?? "CUSTOMER"),
                  }))
                : [];

            setUsers(mapped);
        } catch (err) {
            if ((err as Error).name !== "AbortError") {
                setError((err as Error).message || "Failed to load users");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        fetchUsers(
            {
                email: "",
                username: "",
                role: "",
                fromDate: "",
                toDate: "",
            },
            controller.signal
        );

        return () => controller.abort();
    }, [fetchUsers]);

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate(`/results`, {
            state: {
                initialQ: trimmed,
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

    async function handleResetFilters() {
        setEmailFilter("");
        setUsernameFilter("");
        setRoleFilter("");
        setFromDate("");
        setToDate("");
        setIsFilterOpen(false);

        await fetchUsers({
            email: "",
            username: "",
            role: "",
            fromDate: "",
            toDate: "",
        });
    }

    async function handleApplyFilters(e: React.FormEvent) {
        e.preventDefault();
        setIsFilterOpen(false);

        await fetchUsers({
            email: emailFilter,
            username: usernameFilter,
            role: roleFilter,
            fromDate,
            toDate,
        });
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
                    activeSection="users"
                    onSelectSection={handleSelectSection}
                />

                <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24 max-w-7xl mx-auto">
                    <div className="mb-6 flex items-start justify-between gap-4">
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                            Users
                        </h1>

                        {!loading && !error && (
                            <div className="flex flex-col items-end gap-2">
                                <span className="text-xs sm:text-sm font-medium text-zinc-500">
                                    {users.length}{" "}
                                    {users.length === 1 ? "user" : "users"}
                                </span>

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
                            Loading users...
                        </p>
                    )}

                    {error && (
                        <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm sm:text-base lg:text-lg xl:text-sm text-rose-700">
                            {error}
                        </p>
                    )}

                    {!loading && !error && users.length === 0 && (
                        <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">
                            No users found.
                        </p>
                    )}

                    {!loading && !error && users.length > 0 && (
                        <div className="w-full rounded-sm border border-zinc-200 bg-white shadow-2xs overflow-hidden divide-y divide-zinc-200">
                            {users.map((u) => (
                                <UserRowItem
                                    key={u.id}
                                    user={u}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>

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
                                Filter Users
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

                        <form onSubmit={handleApplyFilters} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-zinc-700">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    value={usernameFilter}
                                    onChange={(e) => setUsernameFilter(e.target.value)}
                                    placeholder="Search by username..."
                                    className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-zinc-700">
                                    Email
                                </label>
                                <input
                                    type="text"
                                    value={emailFilter}
                                    onChange={(e) => setEmailFilter(e.target.value)}
                                    placeholder="Search by email..."
                                    className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-zinc-700">
                                    Role
                                </label>
                                <select
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value)}
                                    className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                >
                                    <option value="">All roles</option>
                                    <option value="CUSTOMER">CUSTOMER</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Created at (From)
                                    </label>
                                    <input
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                        className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                                        Created at (To)
                                    </label>
                                    <input
                                        type="date"
                                        value={toDate}
                                        onChange={(e) => setToDate(e.target.value)}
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
        </div>
    );
}