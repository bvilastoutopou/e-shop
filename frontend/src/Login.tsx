import { useState, type SubmitEvent } from "react";
import {Link} from "react-router-dom";

export function Login(){
    const [username,setUsername] = useState('');
    const [password,setPassword] = useState('');
    const [rememberMe,setRememberMe] = useState(false);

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
                    rememberMe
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
        <div>
            <div></div>
            <div></div>

            <div>
                <form onSubmit={handleSubmit}>
                    <h1>Login</h1>

                    {error && <p role="alert">{error}</p>}
                    {successMessage && <p>{successMessage}</p>}

                    <div>
                        <label htmlFor="username">Username</label>
                        <input id="username" type="text" value={username} required
                         onChange={(e) => setUsername(e.target.value)} />
                    </div>

                    <div>
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" value={password} required
                         onChange={(e) => setPassword(e.target.value)} />
                    </div>

                    <div>
                        <label htmlFor="rememberMe">Remember me</label>
                        <input id="rememberMe" type="checkbox" checked={rememberMe}
                         onChange={(e) => setRememberMe(e.target.checked)} />
                         <a href="#">Forgot password?</a>

                         
                    </div>

                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Logging in..." : "Login"}
                    </button>

                    <p>
                        Don&apos;t have an account? <Link to="/register">Sign up</Link>
                    </p>
                </form>
            </div>

        </div>
    );
}