import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: string[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps): ReactNode | null {
    const { user, loading } = useAuth();

    if (loading || !user) {
        return null;
    }

    if (allowedRoles && !allowedRoles.includes(user.role.toUpperCase())) {
        return (
            <Navigate
                to={user.role.toUpperCase() === "ADMIN" ? "/admin/dashboard/items" : "/dashboard"}
                replace
            />
        );
    }

    return children;
}