import React, { useEffect, useState } from 'react';
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle,
  TextField, Typography, Box
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import API_BASE_URL from '../config';

const API_URL = `${API_BASE_URL}/categories`;

const Category = () => {
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ name: '' });

  const token = localStorage.getItem('restaurant_token');
  //console.log(token)

  const fetchCategories = async () => {
    try {
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Fetch error:', err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpen = (category = null) => {
    if (category) {
      setEditId(category._id);
      setFormData({ name: category.name });
    } else {
      setEditId(null);
      setFormData({ name: '' });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({ name: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      if (!formData.name) return;

      const payload = { name: formData.name };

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
      fetchCategories();
    } catch (err) {
      console.error('Save error:', err.response?.data || err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCategories();
    } catch (err) {
      console.error('Delete error:', err.response?.data || err.message);
    }
  };

  const columns = [
    { field: 'name', headerName: 'Category Name', width: 200 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      renderCell: (params) => (
        <>
          <Button
            onClick={() => handleOpen(params.row)}
            variant="outlined"
            size="small"
            sx={{ mr: 1 }}
          >
            Edit
          </Button>
          <Button
            onClick={() => handleDelete(params.row._id)}
            color="error"
            variant="outlined"
            size="small"
          >
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Manage Categories</Typography>
      <Button
        variant="contained"
        onClick={() => handleOpen()}
        sx={{ mb: 2 }}
      >
        Add Category
      </Button>

      <div style={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={categories}
          columns={columns}
          getRowId={(row) => row._id}
          pageSize={5}
          disableRowSelectionOnClick
        />
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editId ? 'Edit Category' : 'Add Category'}</DialogTitle>
        <DialogContent>
          <TextField
            margin="normal"
            label="Category Name"
            name="name"
            fullWidth
            value={formData.name}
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

export default Category;
