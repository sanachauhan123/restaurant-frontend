import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Select, InputLabel, FormControl
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import API_BASE_URL from '../config';

const API_URL = `${API_BASE_URL}/completeorders`;
const TABLES_URL = `${API_BASE_URL}/tables`;
const MENU_URL = `${API_BASE_URL}/menu`;
// console.log(API_URL)

const Completeorder = () => {
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [menu, setMenu] = useState([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    tableId: '',
    items: []
  });

  const token = localStorage.getItem('restaurant_token');

  const fetchOrders = async () => {
    try {
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data.data || []);
    } catch (err) {
      console.error('Fetch orders error:', err.response?.data || err.message);
    }
  };

  const fetchTables = async () => {
    const res = await axios.get(TABLES_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTables(res.data.data || []);
  };

  const fetchMenu = async () => {
    const res = await axios.get(MENU_URL, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setMenu(res.data.data || []);
  };

  useEffect(() => {
    fetchOrders();
    fetchTables();
    fetchMenu();
  }, []);

  const handleOpen = () => {
    setFormData({ tableId: '', items: [] });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({ tableId: '', items: [] });
  };

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        { menuId: '', name: '', quantity: 1, price: 0 }
      ]
    }));
  };

  const handleItemChange = (index, key, value) => {
    setFormData(prev => {
      const items = [...prev.items];

      if (key === 'menuId') {
        const selectedMenu = menu.find(m => m._id === value);
        const newItem = {
          ...items[index],
          menuId: value,
          name: selectedMenu?.name || '',
          price: selectedMenu?.price || 0
        };

        // Check if another row already has the same menuId
        const dupIndex = items.findIndex(
          (item, i) => i !== index && item.menuId === value
        );

        if (dupIndex !== -1) {
          // Merge quantity and keep price from the menu (or latest)
          items[dupIndex] = {
            ...items[dupIndex],
            quantity:
              Number(items[dupIndex].quantity) + Number(newItem.quantity),
            price: newItem.price // or keep the old price if you prefer
          };
          // Remove the current (duplicate) row
          items.splice(index, 1);
        } else {
          items[index] = newItem;
        }
      } else {
        items[index] = { ...items[index], [key]: value };
      }

      return { ...prev, items };
    });
  };


  const handleSave = async () => {
    try {
      const payload = {
        tableId: formData.tableId,
        items: formData.items.map(item => ({
          menuId: item.menuId,
          name: item.name,
          quantity: parseInt(item.quantity),
          price: parseFloat(item.price)
        }))
      };

      await axios.post(API_URL, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      handleClose();
      fetchOrders();
    } catch (err) {
      console.error('Save error:', err.response?.data || err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API_URL}/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders();
    } catch (err) {
      console.error('Status update error:', err.response?.data || err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders();
    } catch (err) {
      console.error('Delete error:', err.response?.data || err.message);
    }
  };
  const BASENAME = window.location.hostname === "localhost" ? "" : "/restaurantPOS";
  const columns = [
    { field: 'tableId', headerName: 'Table', width: 100 },
    /*{
      field: 'items',
      headerName: 'Items',
      width: 300,
      renderCell: (params) =>
        params.row.items.map(item => `${item.name} (x${item.quantity})`).join(', ')
    },*/
    {
      field: 'items',
      headerName: 'Items',
      flex: 3,
      renderCell: (params) => (
        <div style={{ whiteSpace: 'normal', lineHeight: '1.5' }}>
          {params.row.items.map((item, index) => (
            <div key={index}>
              {item.name} (x{item.quantity})
            </div>
          ))}
        </div>
      )
    },
    { field: 'totalAmount', headerName: 'Total ₹', width: 100 },
    { field: 'status', headerName: 'Status', width: 130 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 500,
      renderCell: (params) => {
        const handlePressInvoice = async() =>{
         try {
        console.log(params.row._id)
         // Open invoice in new tab
        window.open(`${BASENAME}/?invoiceId=${params.row._id}`, '_blank');

        const payload = {
          tableId: params.row.tableId,
          items: params.row.items.map(item => ({
            menuId: item.menuId,
            name: item.name,
            quantity: item.quantity,
            price: item.price
          })),
          totalAmount: params.row.totalAmount,
          status: params.row.status,
          createdAt: params.row.createdAt
        };

        // Post to postorders
        await axios.post(`${API_BASE_URL}/pastorders`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });

         // Delete the order from /orders
        // await axios.delete(`${API_URL}/${params.row._id}`, {
        //   headers: { Authorization: `Bearer ${token}` }
        // });

        fetchOrders();

      } catch (err) {
        console.error('Error posting order:', err.response?.data || err.message);
      }
        }
        return(
        <>
          {/* <Button
            onClick={() => handleStatusChange(params.row._id, 'in-kitchen')}
            size="small"
            sx={{ mr: 1 }}
          >
            In-Kitchen
          </Button>
          <Button
            onClick={() => handleStatusChange(params.row._id, 'served')}
            size="small"
            sx={{ mr: 1 }}
          >
            Served
          </Button> */}
          {/* <Button
            onClick={() => handleDelete(params.row._id)}
            color="error"
            size="small"
          >
            Delete
          </Button> */}
          <Button
            variant="outlined"
            size="small"
            onClick={handlePressInvoice}
          >
            Invoice
          </Button>
        </>
      )}
    }
    
  ];
// console.log(`${import.meta.env.BASE_URL}`)
  return (
    <Box>
      <Typography variant="h5" gutterBottom>Manage Orders</Typography>
      <Button variant="contained" onClick={handleOpen} sx={{ mb: 2 }}>
        Create Order
      </Button>
      <div style={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={orders}
          columns={columns}
          getRowId={(row) => row._id}
          pageSize={5}
        />
      </div>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Create Order</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Table</InputLabel>
            <Select
              value={formData.tableId}
              label="Table"
              onChange={(e) => setFormData({ ...formData, tableId: e.target.value })}
            >
              {tables.map((table) => (
                <MenuItem key={table._id} value={table.number}>
                  Table {table.number}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Typography variant="subtitle1" sx={{ mt: 2 }}>Items</Typography>
          {formData.items.map((item, index) => (
            <Box key={index} sx={{ display: 'flex', gap: 2, my: 1 }}>
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Menu</InputLabel>
                <Select
                  value={item.menuId}
                  label="Menu"
                  onChange={(e) => handleItemChange(index, 'menuId', e.target.value)}
                >
                  {menu.map((m) => (
                    <MenuItem key={m._id} value={m._id}>{m.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Qty"
                type="number"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                sx={{ width: 80 }}
              />
              <TextField
                label="Price"
                type="number"
                value={item.price}
                onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                sx={{ width: 100 }}
              />
            </Box>
          ))}
          <Button onClick={handleAddItem} sx={{ mt: 1 }}>
            + Add Item
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save Order
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Completeorder;
