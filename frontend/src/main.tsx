import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './Login.tsx';
import { Register } from './Register.tsx';
import { AdminDashboard } from './AdminDashboard.tsx';
import "./index.css";
import { AddItems } from './AddItem.tsx';


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/register" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/addItem" element={<AddItems />}></Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
