import { useState, type SubmitEvent } from "react";
import {Link} from "react-router-dom";

export function Register(){
    const [email,setEmail] = useState('');
    const [username,setUsername] = useState('');
    const [password,setPassword] = useState('');
    const [confirmPassword,setConfirmPassword] = useState('');
    

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log({ email,username, password,confirmPassword});
    };

    return (
        <div>
            <div></div>
            <div></div>

            <div>
                <form onSubmit={handleSubmit}>
                    <h1>Sign Up</h1>
                    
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

            

                    <button type="submit">Sign up</button>

                    <p>
                        Already have an account? <Link to="/login">Login</Link>
                    </p>
                </form>
            </div>

        </div>
    );
}