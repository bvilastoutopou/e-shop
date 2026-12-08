import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext.tsx";
import { ProtectedRoute } from "./ProtectedRoute.tsx";
import { GuestRoute } from "./GuestRoute.tsx";
import { Login } from "./Login.tsx";
import { Register } from "./Register.tsx";
import { AdminDashboard } from "./AdminDashboard.tsx";
import "./index.css";
import { ManageItems } from "./ManageItems.tsx";
import { Dashboard } from "./Dashboard.tsx";
import { Results } from "./Results.tsx";
import { ItemPage } from "./ItemPage.tsx";
import { CartView } from "./CartView.tsx";
import { CheckoutSuccess } from "./CheckoutSuccess.tsx";
import { OrdersView } from "./OrderView.tsx";
import { AuditLogsView } from "./AuditLogView.tsx";
import { OrderItemView } from "./OrderItemView.tsx";
import { AdminOrderView } from "./AdminOrderView.tsx";
import { AdminUsersView } from "./AdminUsersView.tsx";

function FallbackRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const target =
    user.role.toUpperCase() === "ADMIN"
      ? "/admin/dashboard/items"
      : "/dashboard";

  return <Navigate to={target} replace />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            }
          />

          <Route
            path="/admin/dashboard/items"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminDashboard /> {/* Admin */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/logs"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AuditLogsView /> {/* Admin */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/manage/items"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <ManageItems /> {/* Admin */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/orders"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminOrderView /> {/* Admin */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard/users"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminUsersView /> {/* Admin */}
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <Dashboard /> {/* Customer */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <CartView /> {/* Customer */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/success"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <CheckoutSuccess /> {/* Customer */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <OrdersView /> {/* Customer */}
              </ProtectedRoute>
            }
          />

          <Route
            path="/results"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "CUSTOMER"]}>
                <Results /> {/* Both */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/items/:name"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "CUSTOMER"]}>
                <ItemPage /> {/* Both */}
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:orderId"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "CUSTOMER"]}>
                <OrderItemView /> {/* Both */}
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<FallbackRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);