import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import { AdminSidebar, type AdminSection } from "./AdminSidebar";
import { AuditLogItem, type AuditLogEntry } from "./AuditLogItem";

export function AuditLogsView() {
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [logs, setLogs] = useState<AuditLogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        async function loadLogs() {
            try {
                setLoading(true);
                setError(null);

                const res = await fetch("http://localhost:8080/api/audit-logs", {
                    credentials: "include",
                    signal: controller.signal,
                });

                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.error || `Request failed with status ${res.status}`);
                }

                const data: AuditLogEntry[] = await res.json();
                setLogs(Array.isArray(data) ? data : []);
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setError((err as Error).message || "Failed to load audit logs");
                }
            } finally {
                setLoading(false);
            }
        }

        loadLogs();

        return () => controller.abort();
    }, []);

    function handleSelectSection(section: AdminSection) {
        if (section === "items") {
            navigate("/admin/dashboard"); // adjust route path if yours differs
        }
    }

    const filteredLogs = logs.filter((log) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            log.description.toLowerCase().includes(q) ||
            log.tableName.toLowerCase().includes(q) ||
            log.actionType.toLowerCase().includes(q)
        );
    });

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={() => {}}
            />

            <div className="pt-16 flex min-h-screen">
                <AdminSidebar
                    activeSection="audit-logs"
                    onSelectSection={handleSelectSection}
                />

                <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24">
                    <div className="mb-6 flex items-baseline justify-between gap-4">
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
                            Audit Logs
                        </h1>

                        {!loading && !error && (
                            <span className="text-xs sm:text-sm font-medium text-zinc-500">
                                {filteredLogs.length} {filteredLogs.length === 1 ? "log" : "logs"}
                            </span>
                        )}
                    </div>

                    {loading && (
                        <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-600">
                            Loading audit logs...
                        </p>
                    )}

                    {error && (
                        <p className="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-sm sm:text-base lg:text-lg xl:text-sm text-rose-700">
                            {error}
                        </p>
                    )}

                    {!loading && !error && filteredLogs.length === 0 && (
                        <p className="text-sm sm:text-base lg:text-lg xl:text-sm text-zinc-500">
                            No audit logs found.
                        </p>
                    )}

                    {!loading && !error && filteredLogs.length > 0 && (
                        <div className="w-full rounded-sm border border-zinc-200 bg-white shadow-2xs overflow-hidden">
                            {filteredLogs.map((log) => (
                                <AuditLogItem key={log.id} log={log} />
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}