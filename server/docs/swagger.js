const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Vurksha Admin API',
      version: '1.0.0',
      description: 'Comprehensive API documentation for Vurksha Admin Panel',
      contact: {
        name: 'API Support',
        email: 'support@vurksha.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: process.env.API_BASE_URL || 'http://localhost:5000/api',
        description: 'Development server'
      },
      {
        url: 'https://api.vurksha.com/api',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token obtained from login endpoint'
        },
        apiKey: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'API key for service-to-service communication'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          required: ['success', 'message'],
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            },
            code: {
              type: 'string',
              example: 'ERROR_CODE'
            },
            errors: {
              type: 'object',
              additionalProperties: {
                type: 'array',
                items: {
                  type: 'string'
                }
              }
            },
            timestamp: {
              type: 'string',
              format: 'date-time'
            },
            path: {
              type: 'string',
              example: '/api/admin/products'
            },
            requestId: {
              type: 'string',
              example: 'req-123456'
            }
          }
        },
        Product: {
          type: 'object',
          required: ['name', 'basePrice', 'category'],
          properties: {
            id: {
              type: 'string',
              example: 'PROD001',
              readOnly: true
            },
            name: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              example: 'Organic Tomatoes'
            },
            slug: {
              type: 'string',
              example: 'organic-tomatoes',
              readOnly: true
            },
            sku: {
              type: 'string',
              pattern: '^[A-Z0-9]{3,20}$',
              example: 'SKU001234'
            },
            basePrice: {
              type: 'number',
              minimum: 0.01,
              maximum: 999999,
              example: 150.00
            },
            salePrice: {
              type: 'number',
              minimum: 0.01,
              example: 120.00
            },
            category: {
              type: 'string',
              enum: ['vegetables', 'fruits', 'dairy', 'grains', 'spices', 'beverages', 'snacks', 'frozen', 'organic', 'bakery'],
              example: 'vegetables'
            },
            description: {
              type: 'string',
              maxLength: 1000,
              example: 'Fresh organic tomatoes grown locally'
            },
            shortDescription: {
              type: 'string',
              maxLength: 200,
              example: 'Fresh organic tomatoes'
            },
            image: {
              type: 'string',
              format: 'uri',
              example: '/uploads/images/tomatoes.jpg'
            },
            gallery: {
              type: 'array',
              items: {
                type: 'string',
                format: 'uri'
              },
              example: ['/uploads/images/tomatoes-1.jpg', '/uploads/images/tomatoes-2.jpg']
            },
            stock: {
              type: 'integer',
              minimum: 0,
              example: 50
            },
            lowStockThreshold: {
              type: 'integer',
              minimum: 0,
              example: 10
            },
            discount: {
              type: 'number',
              minimum: 0,
              maximum: 100,
              example: 20
            },
            isActive: {
              type: 'boolean',
              example: true
            },
            isFeatured: {
              type: 'boolean',
              example: false
            },
            isOrganic: {
              type: 'boolean',
              example: true
            },
            tags: {
              type: 'array',
              items: {
                type: 'string'
              },
              example: ['organic', 'fresh', 'local']
            },
            weights: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  weight: {
                    type: 'string',
                    example: '1'
                  },
                  unit: {
                    type: 'string',
                    enum: ['g', 'kg', 'ml', 'l', 'piece'],
                    example: 'kg'
                  },
                  priceMultiplier: {
                    type: 'number',
                    example: 1.0
                  },
                  stock: {
                    type: 'integer',
                    example: 30
                  }
                }
              }
            },
            nutritionInfo: {
              type: 'object',
              properties: {
                calories: { type: 'number', example: 18 },
                protein: { type: 'number', example: 0.9 },
                carbs: { type: 'number', example: 3.9 },
                fat: { type: 'number', example: 0.2 }
              }
            },
            seo: {
              type: 'object',
              properties: {
                metaTitle: { type: 'string', example: 'Buy Organic Tomatoes - Fresh & Healthy' },
                metaDescription: { type: 'string', example: 'Premium quality organic tomatoes available online' },
                keywords: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['organic', 'tomatoes', 'fresh']
                }
              }
            },
            vendor: {
              type: 'object',
              properties: {
                id: { type: 'string', example: 'VENDOR001' },
                name: { type: 'string', example: 'Local Farm Co.' },
                rating: { type: 'number', example: 4.5 }
              }
            },
            ratings: {
              type: 'object',
              properties: {
                average: { type: 'number', example: 4.2 },
                count: { type: 'integer', example: 156 },
                distribution: {
                  type: 'object',
                  properties: {
                    5: { type: 'integer', example: 89 },
                    4: { type: 'integer', example: 45 },
                    3: { type: 'integer', example: 15 },
                    2: { type: 'integer', example: 5 },
                    1: { type: 'integer', example: 2 }
                  }
                }
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              readOnly: true
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              readOnly: true
            },
            createdBy: {
              type: 'string',
              readOnly: true
            },
            updatedBy: {
              type: 'string',
              readOnly: true
            }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: 'ORD0001',
              readOnly: true
            },
            orderNumber: {
              type: 'string',
              example: 'VRK1641234567890',
              readOnly: true
            },
            customer: {
              type: 'object',
              properties: {
                id: { type: 'string', example: 'CUST001' },
                name: { type: 'string', example: 'John Doe' },
                email: { type: 'string', format: 'email', example: 'john@example.com' },
                phone: { type: 'string', example: '+919876543210' }
              }
            },
            status: {
              type: 'string',
              enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
              example: 'confirmed'
            },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'paid', 'failed', 'refunded'],
              example: 'paid'
            },
            paymentMethod: {
              type: 'string',
              enum: ['cod', 'online', 'wallet'],
              example: 'online'
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'string', example: 'PROD001' },
                  name: { type: 'string', example: 'Organic Tomatoes' },
                  quantity: { type: 'integer', example: 2 },
                  price: { type: 'number', example: 150.00 },
                  weight: { type: 'string', example: '1kg' }
                }
              }
            },
            pricing: {
              type: 'object',
              properties: {
                subtotal: { type: 'number', example: 300.00 },
                discount: { type: 'number', example: 30.00 },
                deliveryFee: { type: 'number', example: 40.00 },
                tax: { type: 'number', example: 25.00 },
                total: { type: 'number', example: 335.00 }
              }
            },
            delivery: {
              type: 'object',
              properties: {
                address: { type: 'string', example: '123 Main St, City, State - 123456' },
                type: { type: 'string', enum: ['standard', 'express', 'same_day'], example: 'standard' },
                estimatedDate: { type: 'string', format: 'date-time' },
                trackingNumber: { type: 'string', example: 'TRK1234567890' }
              }
            },
            statusHistory: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  status: { type: 'string' },
                  reason: { type: 'string' },
                  updatedBy: { type: 'string' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              readOnly: true
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              readOnly: true
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              minimum: 1,
              example: 1
            },
            limit: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              example: 10
            },
            total: {
              type: 'integer',
              example: 150
            },
            pages: {
              type: 'integer',
              example: 15
            },
            hasNext: {
              type: 'boolean',
              example: true
            },
            hasPrev: {
              type: 'boolean',
              example: false
            }
          }
        }
      },
      parameters: {
        PageParam: {
          name: 'page',
          in: 'query',
          description: 'Page number for pagination',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1
          }
        },
        LimitParam: {
          name: 'limit',
          in: 'query',
          description: 'Number of items per page',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
          }
        },
        SearchParam: {
          name: 'search',
          in: 'query',
          description: 'Search query string',
          required: false,
          schema: {
            type: 'string',
            maxLength: 100
          }
        },
        SortParam: {
          name: 'sort',
          in: 'query',
          description: 'Sort field and direction (prefix with - for descending)',
          required: false,
          schema: {
            type: 'string',
            example: '-createdAt'
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Authentication required',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Access token required',
                code: 'TOKEN_MISSING'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Insufficient permissions',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Insufficient permissions. Required: products:read',
                code: 'PERMISSION_DENIED'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Validation failed',
                code: 'VALIDATION_ERROR',
                errors: {
                  name: ['Product name is required'],
                  basePrice: ['Price must be greater than 0']
                }
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Product not found',
                code: 'NOT_FOUND_ERROR'
              }
            }
          }
        },
        RateLimitError: {
          description: 'Rate limit exceeded',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                message: 'Too many requests, please try again later',
                code: 'RATE_LIMIT_ERROR',
                retryAfter: 900
              }
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ],
    tags: [
      {
        name: 'Products',
        description: 'Product management operations'
      },
      {
        name: 'Orders',
        description: 'Order management operations'
      },
      {
        name: 'Analytics',
        description: 'Analytics and reporting'
      },
      {
        name: 'System',
        description: 'System health and monitoring'
      }
    ]
  },
  apis: ['./routes/*.js', './docs/paths/*.yaml'], // Path to the API files
};

// Generate OpenAPI specification
const specs = swaggerJsdoc(options);

// Custom CSS for Swagger UI
const customCss = `
  .swagger-ui .topbar { display: none; }
  .swagger-ui .info { margin: 20px 0; }
  .swagger-ui .info .title { color: #2d5a27; }
  .swagger-ui .scheme-container { background: #f8f9fa; padding: 15px; border-radius: 5px; }
  .swagger-ui .btn.authorize { background-color: #2d5a27; border-color: #2d5a27; }
  .swagger-ui .btn.authorize:hover { background-color: #1e3a1a; }
`;

// Swagger UI options
const swaggerOptions = {
  customCss,
  customSiteTitle: 'Vurksha Admin API Documentation',
  customfavIcon: '/favicon.ico',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'none',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
    tryItOutEnabled: true
  }
};

module.exports = {
  specs,
  swaggerUi,
  swaggerOptions
};
