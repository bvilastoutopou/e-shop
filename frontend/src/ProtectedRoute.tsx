import type { ReactNode } from "react";
import { useAuth } from "./AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode }): ReactNode | null {
    const { user, loading } = useAuth();

    if (loading || !user) {
        return null;
    }

    return children;
}