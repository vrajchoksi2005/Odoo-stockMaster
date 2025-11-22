import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Auth Pages
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';

// Main Pages
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Profile from './pages/Profile';

// Operations Pages
import Receipts from './pages/operations/Receipts';
import Deliveries from './pages/operations/Deliveries';
import Transfers from './pages/operations/Transfers';
import Adjustments from './pages/operations/Adjustments';
import MoveHistory from './pages/operations/MoveHistory';

// Settings Pages
import Warehouses from './pages/settings/Warehouses';

function App() {
  return (
    <ToastProvider>
      <Router>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* Protected Routes */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/profile" element={<Profile />} />
            
            {/* Operations Routes */}
            <Route path="/operations/receipts" element={<Receipts />} />
            <Route path="/operations/deliveries" element={<Deliveries />} />
            <Route path="/operations/transfers" element={<Transfers />} />
            <Route path="/operations/adjustments" element={<Adjustments />} />
            <Route path="/operations/history" element={<MoveHistory />} />
            
            {/* Settings Routes */}
            <Route path="/settings/warehouses" element={<Warehouses />} />
            
            {/* Catch all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </Router>
    </ToastProvider>
  );
}

export default App;
