import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

export function Register() {
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();

    const API_BASE_URL = "http://localhost:8080";

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setIsSubmitting(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    username,
                    password,
                    confirmPassword,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Registration failed");
                return;
            }

            setSuccessMessage(`Account created for ${data.username}! Redirecting to login...`);
            setEmail("");
            setUsername("");
            setPassword("");
            setConfirmPassword("");

            setTimeout(() => {
                navigate("/login");
            }, 1000);
        } catch {
            setError("Could not reach the server. Make sure the backend is running.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-white text-zinc-900 flex items-center justify-center px-4 py-8 sm:px-8 md:px-12 lg:px-16 xl:py-6">
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-24 -right-24 h-60 w-60 md:-top-32 md:-right-32 md:h-96 md:w-96 lg:-top-36 lg:-right-36 lg:h-[30rem] lg:w-[30rem] xl:-top-28 xl:-right-28 xl:h-96 xl:w-96 rounded-full bg-gradient-to-br from-slate-800 via-indigo-700 to-indigo-600 opacity-95"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none fixed bottom-0 left-0 h-32 w-full md:h-52 md:w-5/6 lg:h-64 lg:w-5/6 xl:h-44 xl:w-3/4 bg-gradient-to-tr from-slate-800 via-indigo-700 to-indigo-600 [clip-path:polygon(0_35%,100%_100%,0_100%)]"
            />

            <div className="relative z-10 w-full max-w-md md:max-w-xl lg:max-w-2xl xl:max-w-xl mx-auto bg-white rounded-md px-6 py-7 sm:px-8 sm:py-8 md:px-11 md:py-10 lg:px-12 lg:py-12 xl:px-8 xl:py-7 shadow-md md:shadow-lg border border-zinc-200">
                <form onSubmit={handleSubmit} className="w-full space-y-4 md:space-y-6 lg:space-y-7 xl:space-y-4">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem] xl:text-3xl font-bold text-zinc-900 text-center md:text-left tracking-tight">
                        Sign Up
                    </h1>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-sm bg-rose-50 border border-rose-200 px-3.5 py-2.5 md:px-4 md:py-3 lg:px-5 lg:py-3.5 xl:px-3.5 xl:py-2.5 text-sm md:text-base lg:text-lg xl:text-sm text-rose-700"
                        >
                            {error}
                        </p>
                    )}

                    {successMessage && (
                        <p className="rounded-sm bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 md:px-4 md:py-3 lg:px-5 lg:py-3.5 xl:px-3.5 xl:py-2.5 text-sm md:text-base lg:text-lg xl:text-sm text-indigo-800">
                            {successMessage}
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:gap-5 lg:gap-6 xl:grid-cols-2 xl:gap-x-4 xl:gap-y-4">
                        <div className="flex flex-col space-y-1.5 md:space-y-2 lg:space-y-2.5 xl:space-y-1.5">
                            <label
                                htmlFor="email"
                                className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                            >
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                required
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:px-4 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                            />
                        </div>

                        <div className="flex flex-col space-y-1.5 md:space-y-2 lg:space-y-2.5 xl:space-y-1.5">
                            <label
                                htmlFor="username"
                                className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                            >
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                required
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:px-4 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                            />
                        </div>

                        <div className="flex flex-col space-y-1.5 md:space-y-2 lg:space-y-2.5 xl:space-y-1.5">
                            <label
                                htmlFor="password"
                                className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                required
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:px-4 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                            />
                        </div>

                        <div className="flex flex-col space-y-1.5 md:space-y-2 lg:space-y-2.5 xl:space-y-1.5">
                            <label
                                htmlFor="confirmPassword"
                                className="text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-700"
                            >
                                Confirm password
                            </label>
                            <input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                required
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full rounded-sm border border-zinc-300 bg-white px-3 py-2 md:px-4 md:py-3 lg:px-4 lg:py-3.5 xl:px-3 xl:py-2 text-sm md:text-base lg:text-lg xl:text-sm text-zinc-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-1 w-full rounded-sm bg-gradient-to-r from-slate-800 via-indigo-700 to-indigo-600 px-4 py-2.5 md:py-3.5 lg:py-4 xl:py-2.5 text-sm md:text-base lg:text-lg xl:text-sm font-semibold text-white shadow-xs hover:from-slate-900 hover:via-indigo-800 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                        {isSubmitting ? "Now registering..." : "Register"}
                    </button>

                    <p className="pt-1 text-center text-xs sm:text-sm md:text-base lg:text-lg xl:text-sm font-medium text-zinc-600">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-indigo-700 hover:text-indigo-900 underline-offset-2 hover:underline"
                        >
                            Login
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}