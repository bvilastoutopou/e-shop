interface CheckoutCardProps {
    totalPrice: number;
    onCheckout: () => void;
    isCheckingOut?: boolean;
    disabled?: boolean;
    error?: string | null;
}

export function CheckoutCard({
    totalPrice,
    onCheckout,
    isCheckingOut = false,
    disabled = false,
    error = null,
}: CheckoutCardProps) {
    return (
        <div className="w-full max-w-sm lg:max-w-md rounded-sm border border-zinc-200 bg-zinc-50/70 p-6 sm:p-8 lg:py-10 lg:px-8 shadow-xs flex flex-col items-center justify-between text-center text-zinc-900">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-zinc-900">
                Proceed to checkout
            </h2>

            <p className="mt-8 lg:mt-10 text-base sm:text-lg lg:text-xl font-medium text-zinc-700">
                Total price : <span className="font-bold text-zinc-900">{totalPrice} $</span>
            </p>

            <div className="mt-10 lg:mt-12 w-full flex flex-col items-center justify-center">
                <button
                    type="button"
                    onClick={onCheckout}
                    disabled={disabled || isCheckingOut}
                    className="w-full max-w-xs sm:max-w-sm rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-6 py-4 lg:py-4.5 text-sm sm:text-base font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                >
                    {isCheckingOut ? "Redirecting..." : "Proceed to checkout"}
                </button>

                {error && (
                    <p className="mt-3 text-xs sm:text-sm font-medium text-red-600">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
}