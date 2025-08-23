import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography,
  Grid, Paper, CircularProgress
} from '@mui/material';
import { LineChart } from '@mui/x-charts';
import axios from 'axios';
import API_BASE_URL from '../config';
// import { LineChart } from '@mui/x-charts';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const token = localStorage.getItem('restaurant_token');

  const fetchDashboard = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data.data);
      console.log(res.data.data)
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);
// console.log(data)
  if (!data) return <CircularProgress />;

  const cards = [
    { label: 'Total Sales Today', value: data.totalSalesToday },
    { label: 'Total Sales This Week', value: data.totalSalesWeek },
    { label: 'Total Sales This Month', value: data.totalSalesMonth },
    { label: 'Total Orders', value: data.totalOrders },
    { label: 'Unpaid Orders', value: data.unpaidOrders },
  ];

  return (
    <Box p={2}>
      <Typography variant="h5" mb={2}>Dashboard</Typography>

      <Grid container spacing={2}>
        {cards.map((item, idx) => (
          <Grid item xs={12} sm={6} md={4} key={idx}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" gutterBottom>
                  {item.label}
                </Typography>
                <Typography variant="h5" color="primary">
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 2, mt: 4 }}>
  <Typography variant="h6" mb={2}>
    Top 5 Selling Items
  </Typography>

  {data.topItems.length > 0 ? (
    <Box height={300}>
      <LineChart
        xAxis={[{
          id: 'items',
          data: data.topItems.map(item => item._id),
          scaleType: 'band',
          label: 'Item',
        }]}
        series={[{
          data: data.topItems.map(item => item.totalSold),
          label: 'Total Sold',
        }]}
      />
    </Box>
  ) : (
    <Typography>No sales data available.</Typography>
  )}
</Paper>
    </Box>
  );
};

export default Dashboard;
