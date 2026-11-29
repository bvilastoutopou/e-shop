import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './Login.tsx';
import { Register } from './Register.tsx';
import { AdminDashboard } from './AdminDashboard.tsx';
import "./index.css";
import { ManageItems } from './ManageItems.tsx';
import {Dashboard} from './Dashboard.tsx'
import {Results} from './Results.tsx'
import { ItemPage } from './ItemPage.tsx';


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/register" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/manage/items" element={<ManageItems />}></Route>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/results" element={<Results />} />
        <Route path="/items/:name" element={<ItemPage/>} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
