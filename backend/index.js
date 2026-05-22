require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for frontend requests
app.use(cors());

// Increase request parsing size limits to handle base64 audio strings (up to 50MB)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Log middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Import route coordinators
const translateRouter = require('./routes/translate');
const authRouter = require('./routes/auth');

// Mount routes
app.use('/translate', translateRouter);
app.use('/auth', authRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Vaani Backend is running smoothly.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Global Error Handler]:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'An internal server error occurred.'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`🚀 Vaani Backend listening on port ${PORT}`);
  console.log(`⚡ Base path: http://localhost:${PORT}`);
  console.log(`📡 Health endpoint: http://localhost:${PORT}/health`);
  console.log(`=============================================`);
});
