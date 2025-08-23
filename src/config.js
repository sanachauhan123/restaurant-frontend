// src/config.js

const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'http://83.223.113.92:5000/api'
  : 'http://localhost:5000/api';

export const IMAGE_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://stridedge.tech/restaurantPOS/uploads'
  : 'http://localhost:5000/uploads';

const IMAGE_UPLOAD_URL = process.env.NODE_ENV === 'production'
  ? 'http://83.223.113.92:5000/api'
  : 'http://localhost:5000/api';
export const UPLOAD_API_URL = `${IMAGE_UPLOAD_URL}/upload`;

export default API_BASE_URL; // default export
