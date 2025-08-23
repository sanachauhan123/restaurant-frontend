import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography, Button, Divider } from '@mui/material';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Invoice = () => {
  const { orderId } = useParams();
 // console.log('orderId from params:', orderId);
  const [data, setData] = useState(null);
  const [settings, setSettings] = useState({});
  const token = localStorage.getItem('restaurant_token');
  //console.log(token)
  const printRef = useRef();
  //console.log(JSON.parse(atob(localStorage.getItem('restaurant_token').split('.')[1])));
// http://localhost:5000/api
  const fetchOrder = async () => {
  console.log('📦 Order ID:', orderId);
  console.log('🔐 Token:', token);
    try {
    const res = await axios.get(`${API_BASE_URL}/billing/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log('✅ Got response:', res);
    console.log('📦 Billing data:', JSON.stringify(res.data, null, 2));

    setData({
      order: res.data.order,
      billing: res.data.billing,
    });
  } catch (err) {
    console.error('❌ Axios request failed');
    if (err.response) {
      console.error('📡 Server responded with:', err.response.status, err.response.data);
    } else if (err.request) {
      console.error('⏳ No response received. Request was sent:', err.request);
    } else {
      console.error('⚠️ Error setting up request:', err.message);
    }
  }
};

  const fetchSettings = async () => {
    console.log(API_BASE_URL)
    try {
      const res = await axios.get(`${API_BASE_URL}/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSettings(res.data.data);
      console.log(res.data.data)
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchOrder();
    fetchSettings();
    // eslint-disable-next-line
  }, []);

  const handlePrint = (isThermal = false) => {
    const printContents = printRef.current.innerHTML;
    const win = window.open('', '', 'height=700,width=700');
    const is58mm = settings.printerPaperSize === '58mm';

    win.document.write('<html><head><title>Invoice</title>');

    win.document.write(`
      <style>
        body { 
          font-family: Arial;
          padding: ${isThermal ? '4px' : '20px'};
          width: ${isThermal ? (is58mm ? '58mm' : '80mm') : '210mm'};
          font-size: ${isThermal ? '10px' : '14px'};
        }
        .header { text-align: center; }
        .divider { border-bottom: 1px dashed #ccc; margin: 6px 0; }
        .items th, .items td { padding: 4px; text-align: left; }
        .totals td { padding: 4px; }
        .right { text-align: right; }
        .center { text-align: center; }
        table { width: 100%; border-collapse: collapse; }
        .bold { font-weight: bold; }
      </style>
    `);

    win.document.write('</head><body>');
    win.document.write(printContents);
    win.document.write('</body></html>');
    win.document.close();
    win.print();
  };

  const handleDownloadPDF = async () => {
    const isThermal = settings.printerPaperSize === '58mm' || settings.printerPaperSize === '80mm';
    const width = settings.printerPaperSize === '58mm' ? 58 : settings.printerPaperSize === '80mm' ? 80 : 210;
    const element = printRef.current;

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: isThermal ? [width, canvas.height / 4] : 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Invoice_${orderId}.pdf`);
  };

  const handleMarkPaid = async () => {
    try {
      await axios.put(`${API_BASE_URL}/billing/${orderId}/pay`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchOrder();
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

if (!data || !settings || Object.keys(settings).length === 0)
  return <Typography>Loading...</Typography>;


  const { order, billing } = data;

  const isThermal = settings.printerPaperSize === '58mm' || settings.printerPaperSize === '80mm';

  return (
    <Box>
      <Box ref={printRef} sx={{ p: 2, background: '#fff' }}>
        {/* Header */}
        <Box className="header">
          <Typography variant={isThermal ? 'h6' : 'h5'}>{settings.restaurantName || 'Restaurant Name'}</Typography>
          <Typography>{settings.address || 'Restaurant Address'}</Typography>
          <Typography>Phone: {settings.phone || 'XXXXXXXXXX'}</Typography>
          {settings.gstin && <Typography>GSTIN: {settings.gstin}</Typography>}
        </Box>

        <Divider className="divider" />

        {/* Order Info */}
        <Box sx={{ my: 1 }}>
          <Typography>Order ID: {order._id}</Typography>
          <Typography>Table: {order.tableId}</Typography>
          <Typography>Status: {order.status}</Typography>
          <Typography>Date: {new Date(order.createdAt).toLocaleString()}</Typography>
        </Box>

        <Divider className="divider" />

        {/* Items */}
        <table className="items">
          <thead>
            <tr>
              <th>Item</th>
              <th className="center">Qty</th>
              <th className="right">Price</th>
              <th className="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((item, idx) => (
              <tr key={idx}>
                <td>{item.name}</td>
                <td className="center">{item.quantity}</td>
                <td className="right">{billing.currency}{item.price.toFixed(2)}</td>
                <td className="right">{billing.currency}{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <Divider className="divider" />

        {/* Totals */}
        <table className="totals">
          <tbody>
            <tr>
              <td>Subtotal</td>
              <td className="right">{billing.currency}{billing.subtotal.toFixed(2)}</td>
            </tr>
            {billing.cgst > 0 && (
              <tr>
                <td>CGST</td>
                <td className="right">{billing.currency}{billing.cgst.toFixed(2)}</td>
              </tr>
            )}
            {billing.sgst > 0 && (
              <tr>
                <td>SGST</td>
                <td className="right">{billing.currency}{billing.sgst.toFixed(2)}</td>
              </tr>
            )}
            {billing.igst > 0 && (
              <tr>
                <td>IGST</td>
                <td className="right">{billing.currency}{billing.igst.toFixed(2)}</td>
              </tr>
            )}
            {billing.serviceCharge > 0 && (
              <tr>
                <td>Service Charge</td>
                <td className="right">{billing.currency}{billing.serviceCharge.toFixed(2)}</td>
              </tr>
            )}
            <tr className="bold">
              <td>Total</td>
              <td className="right">{billing.currency}{billing.total.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <Divider className="divider" />

        {/* Footer */}
        {settings.billFooter && (
          <Typography align="center" sx={{ mt: 1 }}>
            {settings.billFooter}
          </Typography>
        )}
      </Box>

      {/* Action Buttons */}
      <Box sx={{ mt: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button variant="contained" onClick={() => handlePrint(false)}>
          Print A4
        </Button>

        <Button variant="outlined" onClick={() => handlePrint(true)}>
          Thermal Print ({settings.printerPaperSize || '80mm'})
        </Button>

        <Button variant="contained" color="secondary" onClick={handleDownloadPDF}>
          Download PDF
        </Button>

        {order.status === 'Unpaid' && (
          <Button variant="outlined" color="success" onClick={handleMarkPaid}>
            Mark as Paid
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default Invoice;
