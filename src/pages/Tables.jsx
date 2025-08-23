import React, { useEffect, useState } from 'react';
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle,
  TextField, Typography, Box
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import API_BASE_URL from '../config';

const API_URL = `${API_BASE_URL}/tables`;

const Tables = () => {
  const [tables, setTables] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ number: '', capacity: '' });

  const token = localStorage.getItem('restaurant_token');

  const fetchTables = async () => {
    try {
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTables(res.data.data || []);
    } catch (err) {
      console.error('Fetch error:', err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleOpen = (table = null) => {
    if (table) {
      setEditId(table._id);
      setFormData({ number: table.number, capacity: table.capacity });
    } else {
      setEditId(null);
      setFormData({ number: '', capacity: '' });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({ number: '', capacity: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      if (!formData.number || !formData.capacity) return;

      const payload = {
        number: formData.number,
        capacity: parseInt(formData.capacity),
      };

      if (editId) {
        await axios.put(`${API_URL}/${editId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post(API_URL, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      handleClose();
      fetchTables();
    } catch (err) {
      console.error('Save error:', err.response?.data || err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTables();
    } catch (err) {
      console.error('Delete error:', err.response?.data || err.message);
    }
  };

  const columns = [
    { field: 'number', headerName: 'Table Number', width: 180 },
    { field: 'capacity', headerName: 'Capacity', width: 120 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      renderCell: (params) => (
        <>
          <Button onClick={() => handleOpen(params.row)} variant="outlined" size="small" sx={{ mr: 1 }}>
            Edit
          </Button>
          <Button onClick={() => handleDelete(params.row._id)} color="error" variant="outlined" size="small">
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Manage Tables</Typography>
      <Button variant="contained" onClick={() => handleOpen()} sx={{ mb: 2 }}>
        Add Table
      </Button>
      <div style={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={tables}
          columns={columns}
          getRowId={(row) => row._id}
          pageSize={5}
          disableRowSelectionOnClick
        />
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editId ? 'Edit Table' : 'Add Table'}</DialogTitle>
        <DialogContent>
          <TextField
            margin="normal"
            label="Table Number"
            name="number"
            fullWidth
            value={formData.number}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            label="Capacity"
            name="capacity"
            type="number"
            fullWidth
            value={formData.capacity}
            onChange={handleChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Tables;
