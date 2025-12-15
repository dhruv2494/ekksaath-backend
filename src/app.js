// // const express = require('express');
// // const cors = require('cors');
// // const helmet = require('helmet');
// // const morgan = require('morgan');
// // const { swaggerUi, specs } = require('./config/swagger');
// // const { errorHandler } = require('./middlewares/errorHandler');
// // const foodRoutes = require('./modules/food/routes');

// // const app = express();

// // // Middlewares
// // app.use(helmet());
// // app.use(cors());
// // app.use(morgan('combined'));
// // app.use(express.json({ limit: '10mb' }));
// // app.use(express.urlencoded({ extended: true }));
// // app.set('trust proxy', true);

// // // Swagger Documentation
// // // app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
// // //   explorer: true,
// // //   customCss: '.swagger-ui .topbar { display: none }'
// // // }));
// // app.get('/swagger.json', (req, res) => {
// //   res.sendFile(__dirname + '/swagger.json');
// // });


// // app.use(
// //   '/api-docs',
// //   swaggerUi.serve,
// //   swaggerUi.setup(specs, {
// //     explorer: true,
// //     customCss: '.swagger-ui .topbar { display: none }',

// //     // IMPORTANT FIX — forces Swagger to always load scripts using HTTP, not HTTPS
// //     swaggerOptions: {
// //       url: '/swagger.json'
// //     }
// //   })
// // );

// // // Health check
// // app.get('/health', (req, res) => {
// //   res.json({ 
// //     status: 'OK', 
// //     message: 'EkSath Super App API is running',
// //     timestamp: new Date().toISOString()
// //   });
// // });

// // // API Routes
// // app.use('/api/auth', require('./modules/auth/routes'));
// // app.use('/api/food', foodRoutes); 
// // // Error handler
// // app.use(errorHandler);

// // // 404 handler
// // app.use('*', (req, res) => {
// //   res.status(404).json({
// //     success: false,
// //     message: `Route ${req.originalUrl} not found`
// //   });
// // });

// // module.exports = app;



// const express = require('express');
// const cors = require('cors');
// const helmet = require('helmet');
// const morgan = require('morgan');
// const path = require('path');
// const { swaggerUi, specs } = require('./config/swagger');

// const app = express();

// // Middleware
// app.use(helmet({
//   contentSecurityPolicy: false, // Disable CSP for Swagger UI
// }));
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(morgan('combined'));

// // Health check
// app.get('/health', (req, res) => {
//   res.status(200).json({ 
//     status: 'OK', 
//     timestamp: new Date().toISOString(),
//     uptime: process.uptime()
//   });
// });

// // Swagger Documentation Setup
// // Serve swagger.json endpoint
// app.get('/api-docs/swagger.json', (req, res) => {
//   res.setHeader('Content-Type', 'application/json');
//   res.send(specs);
// });

// // Setup Swagger UI with proper configuration
// const swaggerOptions = {
//   explorer: true,
//   customCss: '.swagger-ui .topbar { display: none }',
//   customSiteTitle: "Ekksaath API Documentation",
//   swaggerOptions: {
//     persistAuthorization: true,
//   }
// };

// app.use('/api-docs', swaggerUi.serveFiles(specs, swaggerOptions));
// app.get('/api-docs', swaggerUi.setup(specs, swaggerOptions));

// // API Routes
// app.use('/api/auth', require('./modules/auth/routes'));
// app.use('/api/food', require('./modules/food/routes'));
// // Add other routes here

// // 404 handler
// app.use((req, res) => {
//   res.status(404).json({ 
//     error: 'Not Found',
//     message: `Cannot ${req.method} ${req.path}`
//   });
// });

// // Error handler
// app.use((err, req, res, next) => {
//   console.error('Error:', err);
//   res.status(err.status || 500).json({
//     error: err.message || 'Internal Server Error',
//     ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
//   });
// });

// module.exports = app;

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { swaggerUi, specs } = require('./config/swagger');

const app = express();

// Middleware - Helmet with CSP disabled for Swagger UI
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Swagger JSON endpoint
app.get('/api-docs/swagger.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(specs);
});

// Swagger UI Configuration
const swaggerOptions = {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "Ekksaath API Documentation",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
  }
};

// Setup Swagger UI
app.use('/api-docs', swaggerUi.serveFiles(specs, swaggerOptions));
app.get('/api-docs', swaggerUi.setup(specs, swaggerOptions));

// API Routes
try {
  app.use('/api/auth', require('./modules/auth/routes'));
  app.use('/api/food', require('./modules/food/routes'));
  // Add other route modules here
} catch (error) {
  console.error('Error loading routes:', error);
}

// 404 handler - must come after all other routes
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`,
    availableEndpoints: {
      docs: '/api-docs',
      health: '/health',
      auth: '/api/auth/*',
      food: '/api/food/*'
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  const statusCode = err.status || err.statusCode || 500;
  const response = {
    error: err.message || 'Internal Server Error',
    path: req.path,
    method: req.method
  };
  
  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }
  
  res.status(statusCode).json(response);
});

module.exports = app;