import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function GuestRoute({ children }: { children: ReactNode }): ReactNode | null {
    const { user, loading } = useAuth();

    if (loading) {
        return null;
    }

    if (user) {
        const target =
            user.role.toUpperCase() === "ADMIN"
                ? "/admin/dashboard/items"
                : "/dashboard";
        return <Navigate to={target} replace />;
    }

    return children;
}