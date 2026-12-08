import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export interface NavbarProps {
    search?: string;
    setSearch?: (value: string) => void;
    onSearch?: () => void;
}

export function Navbar({
    search,
    setSearch,
    onSearch
}: NavbarProps) {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await logout();
            setMenuOpen(false);
            navigate("/login");
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <div className="gap-3 sm:gap-4 lg:gap-6 px-4 sm:px-7 md:px-8 lg:px-10 fixed top-0 left-0 z-10 grid-cols-[auto_1fr_auto] xl:grid-cols-[1fr_auto_1fr] grid items-center w-full py-3.5 sm:py-4 lg:py-4.5 bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 shadow-sm">
            <div className="text-xl sm:text-2xl lg:text-[1.75rem] xl:text-2xl font-bold tracking-tight text-white">
                Eshop
            </div>

            {setSearch != null && onSearch != null ? (
                <input
                    id="search"
                    placeholder="Search Items"
                    type="text"
                    value={search}
                    className="justify-self-center w-full max-w-48 sm:max-w-72 md:max-w-md lg:max-w-xl xl:max-w-none xl:w-[28rem] h-10 sm:h-11 lg:h-12 xl:h-11 text-sm sm:text-base lg:text-lg xl:text-base placeholder:text-sm sm:placeholder:text-base lg:placeholder:text-lg xl:placeholder:text-base text-left bg-white text-zinc-900 placeholder:text-zinc-400 py-2 px-3.5 sm:px-4 lg:px-4.5 xl:px-4 focus:outline-none focus:ring-2 focus:ring-indigo-300/60 rounded-sm border border-indigo-900/20"
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            onSearch?.();
                        }
                    }}
                />
            ) : (
                <div />
            )}

            <div ref={menuRef} className="relative justify-self-end">
                <button
                    type="button"
                    aria-label="Account menu"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="h-11 w-11 sm:h-12 sm:w-12 lg:h-13 lg:w-13 xl:h-12 xl:w-12 rounded-full bg-white/95 shadow-xs ring-2 ring-white/40 hover:ring-white/80 transition cursor-pointer flex items-center justify-center text-slate-900 font-bold text-base lg:text-lg xl:text-base"
                >
                    {!loading && user ? user.username.charAt(0).toUpperCase() : ""}
                </button>

                {menuOpen && (
                    <div className="absolute right-0 mt-2 w-52 lg:w-60 xl:w-52 rounded-md bg-white shadow-lg border border-zinc-200 py-1.5 text-zinc-800 z-30">
                        {loading ? (
                            <p className="px-4 py-2 text-sm lg:text-base xl:text-sm text-zinc-500">
                                Checking session...
                            </p>
                        ) : user ? (
                            <>
                                <div className="px-4 py-2 border-b border-zinc-100">
                                    <p className="text-sm lg:text-base xl:text-sm font-bold text-zinc-900 truncate">
                                        {user.username}
                                    </p>
                                    <p className="text-xs lg:text-sm xl:text-xs text-zinc-500 truncate">
                                        {user.role}
                                    </p>
                                </div>
                                {!isAdmin && (
                                    <Link
                                        to="/orders"
                                        onClick={() => setMenuOpen(false)}
                                        className="block px-4 py-2.5 text-sm lg:text-base xl:text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                                    >
                                        All Orders
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    disabled={loggingOut}
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2.5 text-sm lg:text-base xl:text-sm font-semibold text-rose-600 hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
                                >
                                    {loggingOut ? "Logging out..." : "Logout"}
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-2.5 text-sm lg:text-base xl:text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-2.5 text-sm lg:text-base xl:text-sm font-semibold text-indigo-700 hover:bg-zinc-50"
                                >
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}