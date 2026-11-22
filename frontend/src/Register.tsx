import { useState, type SubmitEvent } from "react";
import {Link,useNavigate} from "react-router-dom";

export function Register(){
    const [email,setEmail] = useState('');
    const [username,setUsername] = useState('');
    const [password,setPassword] = useState('');
    const [confirmPassword,setConfirmPassword] = useState('');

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
        <div>
            <div></div>
            <div></div>

            

            <div>
                <form onSubmit={handleSubmit}>
                    <h1>Sign Up</h1>

                    {error && <p role="alert">{error}</p>}
                    {successMessage && <p>{successMessage}</p>}
                    
                    <div>
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" value={email} required
                         onChange={(e) => setEmail(e.target.value)} />
                    </div>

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
                        <label htmlFor="confirmPassword">Confirm password</label>
                        <input id="confirmPassword" type="password" value={confirmPassword} required
                         onChange={(e) => setConfirmPassword(e.target.value)} />
                    </div>

            

                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Now registering..." : "Register"}
                    </button>

                    <p>
                        Already have an account? <Link to="/login">Login</Link>
                    </p>
                </form>
            </div>

        </div>
    );
}