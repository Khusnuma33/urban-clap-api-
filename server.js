const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('🚀 ========================================');
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`🚀 Server listening on port ${PORT}`);
  console.log(`🚀 API URL: http://localhost:${PORT}`);
  console.log(`🚀 API Version: ${process.env.API_VERSION || 'v1'}`);
  console.log('🚀 ========================================');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  process.exit(1);
});