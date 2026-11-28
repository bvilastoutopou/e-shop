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
    return (
        <div className="gap-3 sm:gap-4 px-4 sm:px-8 fixed top-0 left-0 z-10 grid-cols-[auto_1fr_auto] xl:grid-cols-[1fr_auto_1fr] grid items-center w-full py-4 sm:py-6 bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700">
            <div className="text-2xl sm:text-3xl md:text-4xl xl:text-2xl font-bold tracking-tight text-white">
                Eshop
            </div>

            {setSearch!=null && onSearch !=null ? (
                <input
                    id="search"
                    placeholder="Search Items"
                    type="text"
                    value={search}
                    className="justify-self-center w-full max-w-44 sm:max-w-72 md:max-w-96 xl:max-w-none xl:w-auto h-10 sm:h-11 md:h-13 xl:h-13 text-sm sm:text-base md:text-lg xl:text-base placeholder:text-sm sm:placeholder:text-base md:placeholder:text-lg xl:placeholder:text-base text-left bg-white py-2 px-3.5 sm:pl-5 xl:pr-60 focus:outline-none rounded-lg"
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

            <div className="justify-self-end h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 xl:h-14 xl:w-14 rounded-full bg-slate-200/90 shadow-inner ring-2 ring-white/40" />
        </div>
    );
}