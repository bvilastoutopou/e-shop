import { useState } from "react";
import { Navbar } from "./Navbar";
import { useNavigate } from "react-router-dom";

export function Dashboard(){

    const navigate = useNavigate();


    const [search, setSearch] = useState("");
    const [cartCount,setCartCount] = useState<number | null>(null);

    function handleSearch() {
        const trimmed = search.trim();
        if (!trimmed) return;

        navigate(`/results`, {
            state: {
                initialQ: trimmed,
            },
        });
    }

    return(
        <div className="min-h-screen bg-slate-50">
            <Navbar
            search={search}
            setSearch={setSearch}
            onSearch={handleSearch}
            />
            <button
                type="button"
                aria-label="Shopping cart"
                className="fixed md:w-30 md:text-5xl flex items-center justify-center md:h-30 text-2xl xl:text-2xl bottom-6 right-6 z-20 w-18 h-18 xl:w-14 xl:h-14 text-white bg-gradient-to-br from-teal-400 via-teal-600 to-teal-800 rounded-full"
            >
                <div className="relative flex items-center justify-center">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-7 h-7 md:w-12 md:h-12 xl:w-6 xl:h-6"
                    >
                        <circle cx="8" cy="21" r="1" />
                        <circle cx="19" cy="21" r="1" />
                        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                    </svg>

                    {cartCount != null && (
                        <span className="absolute -top-2 -right-2.5 flex items-center justify-center min-w-5 h-5 md:min-w-7 md:h-7 xl:min-w-5 xl:h-5 px-1 text-xs md:text-base xl:text-xs font-bold text-teal-900 bg-white rounded-full shadow">
                            {cartCount}
                        </span>
                    )}
                </div>
            </button>
        </div>

        
    );
}