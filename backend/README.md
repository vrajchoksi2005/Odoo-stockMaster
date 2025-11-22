# StockMaster Backend API

A robust, scalable REST API for the StockMaster Inventory Management System built with Node.js, Express, and MongoDB.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control (Admin, Manager, Warehouse Staff)
- **Product Management**: Complete CRUD operations for products with image upload
- **Warehouse Management**: Multi-warehouse inventory tracking and management
- **Stock Operations**:
  - Receipts (incoming stock)
  - Delivery Orders (outgoing stock)
  - Internal Transfers (between warehouses)
  - Inventory Adjustments (stock corrections)
- **Stock Ledger**: Complete audit trail of all stock movements
- **Real-time Notifications**: Low stock alerts, warehouse capacity warnings
- **Dashboard Analytics**: KPIs, trends, and insights
- **Background Jobs**: Automated low stock alerts and warehouse occupancy updates
- **File Uploads**: Product image management with Multer
- **Security**: Helmet, rate limiting, input validation, MongoDB sanitization
- **Error Handling**: Centralized error handling middleware

## 📋 Prerequisites

- Node.js v18+ 
- MongoDB v6+
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file**
```bash
cp .env.example .env
```

4. **Configure environment variables**

Edit `.env` file with your configuration:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGO_URI=mongodb://localhost:27017/stockmaster

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Email (for OTP and notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
EMAIL_FROM=noreply@stockmaster.com

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./public/uploads/products
```

5. **Create upload directories**
```bash
mkdir -p public/uploads/products
```

6. **Seed the database** (optional)
```bash
npm run seed
```

## 🎯 Running the Application

**Development mode** (with auto-restart):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The API will be available at `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "warehouse_staff"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@stockmaster.com",
  "password": "admin123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Forgot Password (Send OTP)
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "admin@stockmaster.com"
}
```

#### Verify OTP
```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "email": "admin@stockmaster.com",
  "otp": "123456"
}
```

#### Reset Password
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "resetToken": "token_from_verify_otp",
  "newPassword": "newpassword123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}
```

### Dashboard Endpoints

#### Get Dashboard Statistics
```http
GET /api/dashboard/stats
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "stats": {
      "totalProducts": 150,
      "lowStockCount": 8,
      "outOfStockCount": 2,
      "totalWarehouses": 3,
      "totalStockValue": 125000.50
    },
    "recentMovements": [...]
  }
}
```

#### Get Movement Trends
```http
GET /api/dashboard/trends?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer {token}
```

#### Get Top Products
```http
GET /api/dashboard/top-products?limit=10&type=most_moved
Authorization: Bearer {token}
```

### Product Endpoints

#### Get All Products
```http
GET /api/products?page=1&limit=10&search=laptop&category=electronics&status=active
Authorization: Bearer {token}
```

#### Get Single Product
```http
GET /api/products/:id
Authorization: Bearer {token}
```

#### Create Product
```http
POST /api/products
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "name": "Laptop Dell XPS 15",
  "description": "High-performance laptop",
  "sku": "LAP-001",
  "category": "category_id",
  "unitPrice": 1299.99,
  "unit": "piece",
  "minStockLevel": 10,
  "maxStockLevel": 100,
  "image": [file]
}
```

#### Update Product
```http
PUT /api/products/:id
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

#### Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer {token}
```

#### Get Product Stock History
```http
GET /api/products/:id/stock-history?page=1&limit=20
Authorization: Bearer {token}
```

### Receipt Endpoints (Incoming Stock)

#### Get All Receipts
```http
GET /api/receipts?warehouse=id&status=pending&page=1&limit=10
Authorization: Bearer {token}
```

#### Create Receipt
```http
POST /api/receipts
Authorization: Bearer {token}

{
  "warehouse": "warehouse_id",
  "supplier": "Supplier Name",
  "receiptDate": "2024-01-15",
  "purchaseOrder": "PO-12345",
  "items": [
    {
      "product": "product_id",
      "quantity": 50,
      "unitPrice": 99.99
    }
  ],
  "notes": "Delivery notes"
}
```

#### Confirm Receipt (Update Stock)
```http
POST /api/receipts/:id/confirm
Authorization: Bearer {token}
```

### Delivery Endpoints (Outgoing Stock)

#### Get All Deliveries
```http
GET /api/deliveries?warehouse=id&customer=name&page=1&limit=10
Authorization: Bearer {token}
```

#### Create Delivery
```http
POST /api/deliveries
Authorization: Bearer {token}

{
  "warehouse": "warehouse_id",
  "customer": "Customer Name",
  "deliveryDate": "2024-01-15",
  "deliveryAddress": "123 Main St, City",
  "items": [
    {
      "product": "product_id",
      "quantity": 10
    }
  ]
}
```

#### Confirm Delivery (Update Stock)
```http
POST /api/deliveries/:id/confirm
Authorization: Bearer {token}
```

### Transfer Endpoints (Between Warehouses)

#### Get All Transfers
```http
GET /api/transfers?fromWarehouse=id&toWarehouse=id
Authorization: Bearer {token}
```

#### Create Transfer
```http
POST /api/transfers
Authorization: Bearer {token}

{
  "fromWarehouse": "warehouse_id_1",
  "toWarehouse": "warehouse_id_2",
  "transferDate": "2024-01-15",
  "items": [
    {
      "product": "product_id",
      "quantity": 25
    }
  ]
}
```

#### Confirm Transfer
```http
POST /api/transfers/:id/confirm
Authorization: Bearer {token}
```

### Adjustment Endpoints (Stock Corrections)

#### Get All Adjustments
```http
GET /api/adjustments?warehouse=id&reason=damaged
Authorization: Bearer {token}
```

#### Create Adjustment
```http
POST /api/adjustments
Authorization: Bearer {token}

{
  "warehouse": "warehouse_id",
  "adjustmentType": "increase",
  "reason": "damaged",
  "adjustmentDate": "2024-01-15",
  "items": [
    {
      "product": "product_id",
      "quantity": 5,
      "notes": "Found damaged units"
    }
  ]
}
```

#### Approve Adjustment
```http
POST /api/adjustments/:id/approve
Authorization: Bearer {token}
```

#### Reject Adjustment
```http
POST /api/adjustments/:id/reject
Authorization: Bearer {token}

{
  "rejectionReason": "Insufficient evidence"
}
```

### Warehouse Endpoints

#### Get All Warehouses
```http
GET /api/warehouses
Authorization: Bearer {token}
```

#### Get Single Warehouse (with products)
```http
GET /api/warehouses/:id
Authorization: Bearer {token}
```

#### Create Warehouse
```http
POST /api/warehouses
Authorization: Bearer {token}

{
  "name": "Main Warehouse",
  "code": "WH-001",
  "address": "123 Main Street",
  "city": "New York",
  "state": "NY",
  "country": "USA",
  "postalCode": "10001",
  "capacity": 10000
}
```

### Category Endpoints

#### Get All Categories
```http
GET /api/categories
Authorization: Bearer {token}
```

#### Create Category
```http
POST /api/categories
Authorization: Bearer {token}

{
  "name": "Electronics",
  "description": "Electronic devices"
}
```

### Stock Ledger Endpoints

#### Get Stock Movements
```http
GET /api/stock-ledger?product=id&warehouse=id&startDate=2024-01-01
Authorization: Bearer {token}
```

#### Get Stock Statistics
```http
GET /api/stock-ledger/stats?warehouse=id&startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer {token}
```

### User Endpoints

#### Get All Users (Admin/Manager)
```http
GET /api/users?role=warehouse_staff
Authorization: Bearer {token}
```

#### Update Profile
```http
PUT /api/users/profile
Authorization: Bearer {token}

{
  "name": "Updated Name",
  "phone": "+1234567890"
}
```

#### Change Password
```http
PUT /api/users/change-password
Authorization: Bearer {token}

{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123"
}
```

### Notification Endpoints

#### Get All Notifications
```http
GET /api/notifications?isRead=false&type=low_stock
Authorization: Bearer {token}
```

#### Get Unread Count
```http
GET /api/notifications/unread-count
Authorization: Bearer {token}
```

#### Mark as Read
```http
PUT /api/notifications/:id/read
Authorization: Bearer {token}
```

#### Mark All as Read
```http
PUT /api/notifications/mark-all-read
Authorization: Bearer {token}
```

## 🔐 Role-Based Access Control

### Admin
- Full access to all endpoints
- Manage users, warehouses, categories
- Delete operations

### Manager
- Create and update products
- Manage all stock operations
- View all warehouses
- Create adjustments

### Warehouse Staff
- View and create operations for assigned warehouse only
- Confirm receipts and deliveries
- Limited to assigned warehouse scope

## 🗄️ Database Models

1. **User** - User accounts with roles
2. **Product** - Product information and multi-warehouse stocks
3. **Category** - Product categories
4. **Warehouse** - Warehouse details and capacity
5. **Receipt** - Incoming stock records
6. **DeliveryOrder** - Outgoing stock records
7. **InternalTransfer** - Inter-warehouse transfers
8. **InventoryAdjustment** - Stock corrections
9. **StockLedger** - Audit trail of all movements
10. **Notification** - User notifications

## 📅 Background Jobs

### Low Stock Alert Job
- **Schedule**: Daily at 9:00 AM
- **Function**: Checks for products below minimum stock level and creates notifications
- **Enabled**: Production mode only

### Warehouse Occupancy Job
- **Schedule**: Every hour
- **Function**: Updates warehouse occupancy statistics and sends capacity warnings
- **Enabled**: Production mode only

## 🧪 Testing

Default test credentials after running `npm run seed`:

**Admin**
- Email: `admin@stockmaster.com`
- Password: `admin123`

**Manager**
- Email: `manager@stockmaster.com`
- Password: `manager123`

**Warehouse Staff**
- Email: `staff@stockmaster.com`
- Password: `staff123`

## 🔧 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/              # Request handlers
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── productController.js
│   │   ├── receiptController.js
│   │   ├── deliveryController.js
│   │   ├── transferController.js
│   │   ├── adjustmentController.js
│   │   ├── warehouseController.js
│   │   ├── categoryController.js
│   │   ├── stockLedgerController.js
│   │   ├── userController.js
│   │   └── notificationController.js
│   ├── middleware/               # Custom middleware
│   │   ├── auth.js              # JWT verification
│   │   ├── authorize.js         # Role-based access
│   │   ├── errorHandler.js      # Error handling
│   │   ├── rateLimiter.js       # Rate limiting
│   │   ├── upload.js            # File upload
│   │   └── validate.js          # Input validation
│   ├── models/                   # Mongoose schemas
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Warehouse.js
│   │   ├── Receipt.js
│   │   ├── DeliveryOrder.js
│   │   ├── InternalTransfer.js
│   │   ├── InventoryAdjustment.js
│   │   ├── StockLedger.js
│   │   └── Notification.js
│   ├── routes/                   # API routes
│   ├── utils/                    # Helper functions
│   │   ├── sendEmail.js
│   │   ├── generateDocumentNumber.js
│   │   ├── generateSKU.js
│   │   ├── stockLedgerLogger.js
│   │   └── stockCalculator.js
│   ├── jobs/                     # Background jobs
│   │   ├── lowStockAlert.js
│   │   └── updateWarehouseOccupancy.js
│   ├── seeds/                    # Database seeders
│   │   └── seedDatabase.js
│   └── app.js                    # Express app setup
├── public/
│   └── uploads/                  # Uploaded files
├── .env.example                  # Environment template
├── .gitignore
├── package.json
├── server.js                     # Entry point
└── README.md
```

## 🚨 Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "statusCode": 400
  }
}
```

Common status codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## 📝 Validation

Input validation using `express-validator`:
- Email format validation
- Required fields checking
- Data type validation
- Custom business logic validation

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Prevent brute force attacks
- **MongoDB Sanitization**: Prevent NoSQL injection
- **JWT**: Secure token-based authentication
- **Password Hashing**: bcryptjs with salt rounds
- **Input Validation**: express-validator

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "statusCode": 400
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10
    }
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License

## 👥 Support

For issues and questions, please open an issue on GitHub.

---

**StockMaster** - Professional Inventory Management System
