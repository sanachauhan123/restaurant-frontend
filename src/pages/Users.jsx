import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Dialog, DialogTitle, DialogContent,
  TextField, DialogActions
} from '@mui/material';
import axios from 'axios';
import API_BASE_URL from '../config';

const Users = () => {
  const token = localStorage.getItem('restaurant_token');
  const [users, setUsers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle save user (edit or add)
  const saveUser = async () => {
    try {
      if (editingUser._id) {
        // Update existing user
        await axios.put(`${API_BASE_URL}/user/${editingUser._id}`, editingUser, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        // Add new user
        await axios.post(`${API_BASE_URL}/user`, editingUser, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setOpenDialog(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Users</Typography>
      <Button
        variant="contained"
        sx={{ mb: 2 }}
        onClick={() => { setEditingUser({ name: '', contact: '' }); setOpenDialog(true); }}
      >
        Add User
      </Button>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user._id}>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.contact}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    onClick={() => { setEditingUser(user); setOpenDialog(true); }}
                  >
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit User Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>{editingUser?._id ? 'Edit User' : 'Add User'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField
            label="Name"
            value={editingUser?.name || ''}
            onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
          />
          <TextField
            label="Contact"
            value={editingUser?.contact || ''}
            onChange={(e) => setEditingUser({ ...editingUser, contact: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveUser}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
