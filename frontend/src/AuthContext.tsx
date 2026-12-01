import {createContext, useCallback, useContext, useEffect, useState, type ReactNode} from "react";

export interface AuthUser {
    id: number;
    username: string;
    email: string;
    role: string;
}

interface AuthContextValue {
    user: AuthUser | null;
    loading: boolean;
    setUser: (user: AuthUser | null) => void;
    refreshUser: () => Promise<AuthUser | null>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const API_BASE_URL = "http://localhost:8080";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
                credentials: "include",
            });

            if (!res.ok) {
                setUser(null);
                return null;
            }

            const data: AuthUser = await res.json();
            setUser(data);
            return data;
        } catch {
            setUser(null);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    const logout = useCallback(async () => {
        try {
            await fetch(`${API_BASE_URL}/api/auth/logout`, {
                method: "POST",
                credentials: "include",
            });
        } finally {
            setUser(null);
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, setUser, refreshUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }
    return ctx;
}