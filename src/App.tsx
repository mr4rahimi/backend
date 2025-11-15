import React from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import { Routes, Route } from 'react-router-dom';
import ServicesPage from './pages/admin/ServicesPage';
import BrandsPage from './pages/admin/BrandsPage';
import ModelsPage from './pages/admin/ModelsPage';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './auth/ProtectedRoute';


export default function App() {
  return (
    <div className="app-shell">
      <Header />
      <div className="main-area">
        <aside className="sidebar">
          <Sidebar />
        </aside>

        <main className="content">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/admin/services" element={<ProtectedRoute><ServicesPage /></ProtectedRoute>} />
              <Route path="/admin/brands" element={<ProtectedRoute><BrandsPage /></ProtectedRoute>} />
              <Route path="/admin/models" element={<ProtectedRoute><ModelsPage /></ProtectedRoute>} />
            </Routes>

          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}