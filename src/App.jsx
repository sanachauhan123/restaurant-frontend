// src/App.jsx
import React ,{useEffect } from 'react';
import { Routes, Route, useNavigate  } from 'react-router-dom';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Orders from './pages/Orders';
import Category from './pages/Category';
import Menu from './pages/Menu';
import Tables from './pages/Tables';
import Logout from './pages/Logout';
import Invoice from './pages/Invoice';
import Settings from './pages/Settings';

const App = () => {
    const navigate = useNavigate();

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const invoiceId = searchParams.get('invoiceId');

    if (invoiceId) {
      navigate(`/dashboard/invoice/${invoiceId}`);
    }
  }, []);
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="orders" element={<Orders />} />
        <Route path="invoice/:orderId" element={<Invoice />} />
        <Route path="menu" element={<Menu />} />
        <Route path="categories" element={<Category />} />
        <Route path="tables" element={<Tables />} />
        <Route path="settings" element={<Settings />} />
        <Route path="logout" element={<Logout />} />
      </Route>
    </Routes>
  );
};

export default App;
