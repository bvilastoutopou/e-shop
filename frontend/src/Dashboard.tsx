import { useState } from "react";
import { Navbar } from "./Navbar";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";
    const [search, setSearch] = useState("");

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate(`/results`, {
            state: {
                initialQ: trimmed,
            },
        });
    }

    function handleJumpToSearch() {
        const input = document.getElementById("search");
        if (input) {
            input.focus();
            input.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
            <Navbar
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
            />

            <main className="flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-10 lg:px-16 pt-20 pb-24 max-w-5xl w-full mx-auto">
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-zinc-900">
                    Welcome to our eshop
                </h1>

                <div className="mt-7 sm:mt-8">
                    <button
                        type="button"
                        onClick={handleJumpToSearch}
                        className="rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-bold uppercase tracking-wider text-white shadow-sm hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 active:scale-[0.98] transition cursor-pointer"
                    >
                        Jump to search
                    </button>
                </div>
            </main>

            {!isAdmin && (
                <button
                    type="button"
                    aria-label="Shopping cart"
                    onClick={() => navigate("/cart")}
                    className="fixed bottom-6 right-6 z-20 flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 xl:w-14 xl:h-14 text-white bg-gradient-to-br from-slate-800 via-indigo-700 to-indigo-600 hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-9 lg:h-9 xl:w-6 xl:h-6"
                    >
                        <circle cx="8" cy="21" r="1" />
                        <circle cx="19" cy="21" r="1" />
                        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                    </svg>
                </button>
            )}
        </div>
    );
}