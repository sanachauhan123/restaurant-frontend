import React, { useEffect, useState } from 'react';
import {
  Box, Typography, TextField, Button, FormControl,
  InputLabel, Select, MenuItem, Paper
} from '@mui/material';
import axios from 'axios';
import API_BASE_URL from '../config';

const API_URL = `${API_BASE_URL}/settings`;

const Settings = () => {
  const [form, setForm] = useState({
    restaurantName: '',
    address: '',
    phone: '',
    gstType: 'intra-state',
    gstPercent: 0,
    cgstPercent: 0,
    sgstPercent: 0,
    currency: '₹',
    printerName: '',
    billFooter: '',
    serviceChargePercent: 0,
    gstin: '',
  });

  const token = localStorage.getItem('restaurant_token');
  const [loading, setLoading] = useState(true);
// console.log(process.env.NODE_ENV);

  const fetchSettings = async () => {
    try {
      console.log('Fetching from:', API_URL);
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.data) {
        setForm(res.data.data);
      }
    } catch (err) {
      console.error(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      await axios.post(API_URL, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Settings saved successfully!');
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };
  // console.log(form)

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Restaurant Settings</Typography>
      {loading ? <Typography>Loading settings...</Typography> : (
      <Paper sx={{ p: 3, mb: 3 }}>
        {/* Restaurant Info */}
        <TextField
          fullWidth
          label="Restaurant Name"
          name="restaurantName"
          value={form.restaurantName}
          onChange={handleChange}
          sx={{ mb: 2 }}
          required
        />
        <TextField
          fullWidth
          label="Address"
          name="address"
          value={form.address}
          onChange={handleChange}
          sx={{ mb: 2 }}
          required
        />
        <TextField
          fullWidth
          label="Phone Number"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          sx={{ mb: 2 }}
          required
        />
        <TextField
          fullWidth
          label="GSTIN (Optional)"
          name="gstin"
          value={form.gstin}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />

        {/* GST Settings */}
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>GST Type</InputLabel>
          <Select
            name="gstType"
            value={form.gstType || 'none'}
            label="GST Type"
            onChange={handleChange}
          >
            <MenuItem value="intra-state">Intra-State (CGST + SGST)</MenuItem>
            <MenuItem value="inter-state">Inter-State (IGST)</MenuItem>
            <MenuItem value="none">No GST</MenuItem>
          </Select>
        </FormControl>

        {form.gstType === 'inter-state' && (
          <TextField
            fullWidth
            label="IGST %"
            name="gstPercent"
            type="number"
            value={form.gstPercent}
            onChange={handleChange}
            sx={{ mb: 2 }}
          />
        )}

        {form.gstType === 'intra-state' && (
          <>
            <TextField
              fullWidth
              label="CGST %"
              name="cgstPercent"
              type="number"
              value={form.cgstPercent}
              onChange={handleChange}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="SGST %"
              name="sgstPercent"
              type="number"
              value={form.sgstPercent}
              onChange={handleChange}
              sx={{ mb: 2 }}
            />
          </>
        )}

        {/* Other Settings */}
        <TextField
          fullWidth
          label="Currency Symbol (₹, $, etc.)"
          name="currency"
          value={form.currency}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Service Charge % (Optional)"
          name="serviceChargePercent"
          type="number"
          value={form.serviceChargePercent}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Printer Paper Size</InputLabel>
          <Select
            name="printerPaperSize"
            value={form.printerPaperSize || '80mm'}
            label="Printer Paper Size"
            onChange={handleChange}
          >
            <MenuItem value="80mm">80mm (Standard)</MenuItem>
            <MenuItem value="58mm">58mm (Thermal Small)</MenuItem>
          </Select>
        </FormControl>

        <TextField
          fullWidth
          label="Printer Name (optional)"
          name="printerName"
          value={form.printerName}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Bill Footer Text (Thank you, Visit Again)"
          name="billFooter"
          value={form.billFooter}
          onChange={handleChange}
          sx={{ mb: 2 }}
        />

        <Button variant="contained" onClick={handleSubmit}>
          Save Settings
        </Button>
      </Paper>
      )}
    </Box>
  );
};

export default Settings;
