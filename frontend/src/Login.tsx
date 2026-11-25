import { useState, type SubmitEvent } from "react";
import { Link } from "react-router-dom";

export function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const API_BASE_URL = "http://localhost:8080";

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setIsSubmitting(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    username,
                    password,
                    rememberMe,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Login failed");
                return;
            }

            setSuccessMessage(`User ${data.username} has logged in!`);
            setUsername("");
            setPassword("");
            setRememberMe(false);
        } catch {
            setError("Could not reach the server. Make sure the backend is running.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-white flex items-center justify-center px-4 py-8 md:px-10">
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-24 -right-24 h-60 w-60 md:-top-32 md:-right-32 md:h-[28rem] md:w-[28rem] xl:-top-28 xl:-right-28 xl:h-96 xl:w-96 rounded-full bg-gradient-to-br from-teal-400 via-teal-600 to-teal-800 opacity-95"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none fixed bottom-0 left-0 h-32 w-full md:h-60 md:w-5/6 xl:h-48 xl:w-3/4 bg-gradient-to-tr from-teal-800 via-teal-600 to-teal-400 [clip-path:polygon(0_35%,100%_100%,0_100%)]"
            />

            <div className="relative z-10 w-full max-w-md md:max-w-2xl xl:max-w-lg mx-auto bg-white/95 backdrop-blur-xs rounded-2xl md:rounded-3xl px-6 py-8 md:px-14 md:py-16 xl:px-10 xl:py-10 shadow-xl md:shadow-2xl border border-gray-100">
                <form onSubmit={handleSubmit} className="w-full space-y-5 md:space-y-7 xl:space-y-5">
                    <h1 className="text-3xl md:text-5xl xl:text-3xl font-bold text-gray-900 text-center md:text-left tracking-tight">
                        Login
                    </h1>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 md:px-5 md:py-4 xl:px-4 xl:py-3 text-sm md:text-lg xl:text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    {successMessage && (
                        <p className="rounded-lg bg-teal-50 border border-teal-200 px-4 py-3 md:px-5 md:py-4 xl:px-4 xl:py-3 text-sm md:text-lg xl:text-sm text-teal-800">
                            {successMessage}
                        </p>
                    )}

                    <div className="flex flex-col space-y-1.5 md:space-y-2.5 xl:space-y-1.5">
                        <label
                            htmlFor="username"
                            className="text-base md:text-xl xl:text-base font-medium text-gray-700"
                        >
                            Username
                        </label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            required
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 md:px-5 md:py-4 xl:px-3.5 xl:py-2.5 text-base md:text-xl xl:text-base text-gray-900 shadow-2xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition"
                        />
                    </div>

                    <div className="flex flex-col space-y-1.5 md:space-y-2.5 xl:space-y-1.5">
                        <label
                            htmlFor="password"
                            className="text-base md:text-xl xl:text-base font-medium text-gray-700"
                        >
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            required
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 md:px-5 md:py-4 xl:px-3.5 xl:py-2.5 text-base md:text-xl xl:text-base text-gray-900 shadow-2xs focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition"
                        />
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5 md:pt-1">
                        <div className="flex items-center space-x-2 md:space-x-3 xl:space-x-2">
                            <label
                                htmlFor="rememberMe"
                                className="text-sm md:text-lg xl:text-sm font-medium text-gray-700 cursor-pointer"
                            >
                                Remember me
                            </label>
                            <input
                                id="rememberMe"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 md:h-5 md:w-5 xl:h-4 xl:w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500/30 accent-teal-600 cursor-pointer"
                            />
                        </div>

                        <a
                            href="#"
                            className="text-sm md:text-lg xl:text-sm font-semibold text-teal-700 hover:text-teal-900 hover:underline underline-offset-2"
                        >
                            Forgot password?
                        </a>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-2 w-full rounded-lg bg-gradient-to-r from-slate-500 via-teal-600 to-teal-700 px-4 py-3 md:py-4 xl:py-3 text-base md:text-xl xl:text-base font-semibold text-white shadow-sm hover:from-slate-600 hover:via-teal-700 hover:to-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                        {isSubmitting ? "Logging in..." : "Login"}
                    </button>

                    <p className="pt-1 text-center text-sm md:text-lg xl:text-sm font-medium text-teal-700">
                        Don&apos;t have an account?{" "}
                        <Link
                            to="/register"
                            className="font-semibold text-teal-700 hover:text-teal-900 underline-offset-2 hover:underline"
                        >
                            Sign up
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}