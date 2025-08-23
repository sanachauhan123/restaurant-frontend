// src/layouts/DashboardLayout.jsx
import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Box, Toolbar } from '@mui/material';
import Sidebar from '../components/Sidebar';

const DashboardLayout = () => {
  const navigate = useNavigate();

  const handleSelect = (menu) => {
    navigate(`/dashboard/${menu}`);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <Sidebar onSelect={handleSelect} />
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;
