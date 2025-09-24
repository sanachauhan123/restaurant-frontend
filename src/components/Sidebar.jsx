import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Toolbar,
  Typography,
  Divider,
  Box,
  useTheme,
} from '@mui/material';

import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ReceiptIcon from '@mui/icons-material/Receipt';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import TableBarIcon from '@mui/icons-material/TableBar';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';

const drawerWidth = 240;

const menuItems = [
  { label: 'Dashboard', value: '', icon: <DashboardIcon /> },
  { label: 'Users', value: 'users', icon: <ReceiptIcon /> },
  { label: 'CurrentTables', value: 'orders', icon: <ReceiptIcon /> },
  { label: 'Menu', value: 'menu', icon: <RestaurantMenuIcon /> },
  { label: 'Category', value: 'categories', icon: <RestaurantMenuIcon /> },
  { label: 'Tables', value: 'tables', icon: <TableBarIcon /> },
  { label: 'Settings', value: 'settings', icon: <SettingsIcon />},
  { label: 'Logout', value: 'logout', icon: <LogoutIcon /> },
];

const Sidebar = ({ onSelect }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [selected, setSelected] = useState('');
  const theme = useTheme();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: collapsed ? 72 : drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: collapsed ? 72 : drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: theme.palette.background.paper,
          borderRight: `1px solid ${theme.palette.divider}`,
          transition: 'width 0.3s',
        },
      }}
    >
      <Toolbar
        sx={{
          display: 'flex',
          justifyContent: collapsed ? 'center' : 'space-between',
          px: 2,
        }}
      >
        {!collapsed && (
          <Typography
            variant="h6"
            noWrap
            sx={{ fontWeight: 'bold', color: theme.palette.primary.main }}
          >
            🍽️ RestoPanel
          </Typography>
        )}
        <IconButton onClick={() => setCollapsed(!collapsed)} size="small">
          <MenuIcon />
        </IconButton>
      </Toolbar>

      <Divider />

      <List disablePadding>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.value}
            selected={selected === item.value}
            onClick={() => {
              setSelected(item.value);
              onSelect(item.value);
            }}
            sx={{
              borderRadius: 2,
              margin: '4px 8px',
              color: theme.palette.text.primary,
              '&.Mui-selected': {
                backgroundColor: theme.palette.primary.light,
                color: theme.palette.primary.contrastText,
                '& .MuiListItemIcon-root': {
                  color: theme.palette.primary.contrastText,
                },
              },
              '&:hover': {
                backgroundColor: theme.palette.action.hover,
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 36,
                color:
                  selected === item.value
                    ? theme.palette.primary.contrastText
                    : theme.palette.text.secondary,
              }}
            >
              {item.icon}
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontWeight: selected === item.value ? 600 : 400 }}
              />
            )}
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
