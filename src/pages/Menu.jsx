import React, { useEffect, useState } from 'react';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  TextField, Typography, Switch, FormControlLabel, MenuItem, Select, InputLabel
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import  API_BASE_URL from '../config';
import { IMAGE_BASE_URL, UPLOAD_API_URL  } from '../config'; // ✅ named export


const API_URL = `${API_BASE_URL}/menu`;
const CATEGORY_API_URL = `${API_BASE_URL}/categories`;
const IMAGE_UPLOAD_URL = `${UPLOAD_API_URL}`;
//console.log(IMAGE_BASE_URL)

const Menu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    description: '',
    image: '',
    available: true
  });
  const [imageFile, setImageFile] = useState(null);

  const token = localStorage.getItem('restaurant_token');
//console.log(token)
  const fetchMenu = async () => {
    try {
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMenuItems(res.data.data || []);
    } catch (err) {
      console.error('Fetch menu error:', err.response?.data || err.message);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get(CATEGORY_API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Fetch categories error:', err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchMenu();
    fetchCategories();
  }, []);

  const handleOpen = (item = null) => {
    if (item) {
      setEditId(item._id);
      setFormData({
        name: item.name,
        price: item.price,
        category: item.category,
        description: item.description,
        image: item.image,
        available: item.available
      });
    } else {
      setEditId(null);
      setFormData({
        name: '',
        price: '',
        category: '',
        description: '',
        image: '',
        available: true
      });
    }
    setImageFile(null);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({
      name: '',
      price: '',
      category: '',
      description: '',
      image: '',
      available: true
    });
    setImageFile(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (e) => {
    setFormData(prev => ({ ...prev, available: e.target.checked }));
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const uploadImage = async () => {
    if (!imageFile) return '';

    const formData = new FormData();
    formData.append('image', imageFile);

    try {
      const res = await axios.post(IMAGE_UPLOAD_URL, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      return res.data.imageUrl;  // Expect backend to return uploaded image URL
    } catch (err) {
      console.error('Image upload failed:', err.response?.data || err.message);
      return '';
    }
  };

  const handleSave = async () => {
    try {
      let imageUrl = formData.image;
      //console.log(imageUrl)

      if (imageFile) {
        const uploadedUrl = await uploadImage();
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }

      const payload = {
        name: formData.name,
        price: parseFloat(formData.price),
        category: formData.category,
        description: formData.description,
        image: imageUrl,
        available: formData.available,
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
      fetchMenu();
    } catch (err) {
      console.error('Save error:', err.response?.data || err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchMenu();
    } catch (err) {
      console.error('Delete error:', err.response?.data || err.message);
    }
  };

  const columns = [
    { field: 'name', headerName: 'Name', width: 150 },
    { field: 'price', headerName: 'Price', width: 100 },
    { field: 'category', headerName: 'Category', width: 130 },
    {
      field: 'image',
      headerName: 'Image',
      width: 150,
      renderCell: (params) => params.row.image ? (
        <img src={`${IMAGE_BASE_URL}/${params.row.image}`} alt="Menu Item" width="50" height="50"/>
        // <img src="https://stridedge.tech/restaurantPOS/uploads/1753267590661-image.jpg" />
      ) : 'No Image'
    },
    { field: 'available', headerName: 'Available', width: 100, renderCell: (params) => params.row.available ? 'Yes' : 'No' },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 220,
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
      <Typography variant="h5" gutterBottom>Manage Menu</Typography>
      <Button variant="contained" onClick={() => handleOpen()} sx={{ mb: 2 }}>
        Add Menu Item
      </Button>
      <div style={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={menuItems}
          columns={columns}
          getRowId={(row) => row._id}
          pageSize={5}
          disableRowSelectionOnClick
        />
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editId ? 'Edit Menu Item' : 'Add Menu Item'}</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Name"
            name="name"
            fullWidth
            value={formData.name}
            onChange={handleChange}
          />
          <TextField
            margin="dense"
            label="Price"
            name="price"
            type="number"
            fullWidth
            value={formData.price}
            onChange={handleChange}
          />
          <InputLabel sx={{ mt: 2 }}>Category</InputLabel>
          <Select
            fullWidth
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            {categories.map((cat) => (
              <MenuItem key={cat._id} value={cat.name}>
                {cat.name}
              </MenuItem>
            ))}
          </Select>
          <TextField
            margin="dense"
            label="Description"
            name="description"
            fullWidth
            multiline
            rows={2}
            value={formData.description}
            onChange={handleChange}
          />
          <TextField
            margin="dense"
            label="Image URL (optional)"
            name="image"
            fullWidth
            value={formData.image}
            onChange={handleChange}
          />
          <Button
            variant="outlined"
            component="label"
            sx={{ mt: 1, mb: 1 }}
          >
            Upload Image
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handleFileChange}
            />
          </Button>
          <FormControlLabel
            control={
              <Switch
                checked={formData.available}
                onChange={handleToggle}
                color="primary"
              />
            }
            label="Available"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Menu;
