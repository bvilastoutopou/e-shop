import { useState, type SubmitEvent } from "react";
import {Link} from "react-router-dom";

export function Login(){
    const [username,setUsername] = useState('');
    const [password,setPassword] = useState('');
    const [rememberMe,setRememberMe] = useState(false);

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log({ username, password, rememberMe });
    };

    return (
        <div>
            <div></div>
            <div></div>

            <div>
                <form onSubmit={handleSubmit}>
                    <h1>Login</h1>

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

                    <button type="submit">Login</button>

                    <p>
                        Don&apos;t have an account? <Link to="/register">Sign up</Link>
                    </p>
                </form>
            </div>

        </div>
    );
}