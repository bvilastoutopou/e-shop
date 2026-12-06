import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider} from "./AuthContext.tsx";
import {ProtectedRoute} from "./ProtectedRoute.tsx"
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


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/admin/dashboard/items"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/dashboard/logs"
            element={
              <ProtectedRoute>
                <AuditLogsView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/manage/items"
            element={
              <ProtectedRoute>
                <ManageItems />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results"
            element={
              <ProtectedRoute>
                <Results />
              </ProtectedRoute>
            }
          />
          <Route
            path="/items/:name"
            element={
              <ProtectedRoute>
                <ItemPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout/success"
            element={
              <ProtectedRoute>
                <CheckoutSuccess />
              </ProtectedRoute>
            }
          />
           <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersView />
              </ProtectedRoute>
            }
          />
           
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);