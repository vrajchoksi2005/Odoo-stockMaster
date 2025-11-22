# 📦 StockMaster - Inventory Management System

A comprehensive, professional-grade inventory management system built with the MERN stack (MongoDB, Express.js, React.js, Node.js). StockMaster helps businesses efficiently manage their inventory across multiple warehouses with real-time tracking, automated alerts, and detailed reporting.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![React](https://img.shields.io/badge/react-18.3.1-61dafb)

---

## 🌟 Key Features

### 📊 Dashboard & Analytics
- **Real-time KPIs**: Total products, low stock alerts, out-of-stock items, warehouse count, total stock value
- **Movement Trends**: Visual charts showing stock movements over time
- **Recent Activity**: Track latest operations (receipts, deliveries, transfers, adjustments)
- **Top Products**: Most moved, highest value, and trending items

### 🏭 Multi-Warehouse Management
- Multiple warehouse support with individual capacity tracking
- Warehouse-wise stock distribution for each product
- Capacity utilization monitoring with color-coded indicators
- Location-based inventory tracking

### 📦 Product Management
- **Grid & List Views**: Toggle between visual and tabular product displays
- **Comprehensive Details**: SKU, category, unit price, min/max stock levels, descriptions
- **Image Upload**: Product photos with preview
- **Stock Level Indicators**: Real-time status badges (In Stock, Low Stock, Out of Stock)
- **Warehouse Distribution**: See product quantities across all warehouses
- **Search & Filter**: Quick product discovery by name, SKU, or category

### 🔄 Stock Operations
- **Receipts**: Record incoming stock from suppliers with PO tracking
- **Deliveries**: Manage outgoing stock to customers with delivery addresses
- **Internal Transfers**: Move stock between warehouses seamlessly
- **Inventory Adjustments**: Handle stock corrections, damage, theft, found items
- **Move History**: Complete audit trail of all stock movements with export capability

### 📋 Stock Ledger
- Complete audit trail of every stock movement
- Filter by product, warehouse, date range, and operation type
- Transaction details including quantities, prices, and performing user
- Export capabilities for reporting

### 🔐 Role-Based Access Control
- **Admin**: Full system access, user management, delete operations
- **Manager**: Product and operations management, reporting
- **Warehouse Staff**: Limited to assigned warehouse operations

### 🔔 Smart Notifications
- Low stock alerts (automated daily checks)
- Warehouse capacity warnings
- Operation confirmations
- Real-time notification center with unread count

### 🎨 Modern UI/UX
- Professional, clean interface with Tailwind CSS
- Smooth animations and transitions
- Responsive design (mobile, tablet, desktop)
- Loading states with skeleton screens
- Toast notifications for user feedback
- Modal dialogs for forms
- Indian Rupee (₹) currency support with proper formatting

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- **MongoDB** v6 or higher
- **npm** or **yarn**

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/yourusername/stockmaster.git
cd stockmaster
```

### 2️⃣ Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# Required variables:
# NODE_ENV=development
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/stockmaster
# JWT_SECRET=your_secret_key_here
# CLIENT_URL=http://localhost:5173

# Start MongoDB (if not running)
# Windows: mongod
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Seed database with test data (optional)
npm run seed

# Start backend server
npm run dev
```

Backend will be running at `http://localhost:5000`

### 3️⃣ Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be running at `http://localhost:5173`

### 4️⃣ Access the Application

Open your browser and navigate to: `http://localhost:5173`

**Test Credentials** (after seeding):
- **Admin**: `admin@stockmaster.com` / `admin123`
- **Manager**: `manager@stockmaster.com` / `manager123`
- **Staff**: `staff@stockmaster.com` / `staff123`

---

## 📁 Project Structure

```
stockmaster/
├── backend/                      # Node.js + Express API
│   ├── src/
│   │   ├── config/              # Database configuration
│   │   ├── controllers/         # Request handlers (business logic)
│   │   ├── middleware/          # Auth, validation, error handling
│   │   ├── models/              # Mongoose schemas
│   │   ├── routes/              # API endpoints
│   │   ├── utils/               # Helper functions
│   │   ├── jobs/                # Background jobs (cron tasks)
│   │   ├── seeds/               # Database seeders
│   │   └── app.js               # Express app setup
│   ├── public/uploads/          # Uploaded product images
│   ├── .env.example             # Environment variables template
│   ├── package.json
│   ├── server.js                # Entry point
│   └── README.md
│
├── frontend/                     # React.js application
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/          # Reusable UI components
│   │   │   │   ├── Badge.jsx
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Dropdown.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Pagination.jsx
│   │   │   │   ├── Skeleton.jsx
│   │   │   │   ├── Table.jsx
│   │   │   │   └── Toast.jsx
│   │   │   └── layout/          # Layout components
│   │   │       ├── Layout.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── TopBar.jsx
│   │   ├── context/             # React Context (Auth, Toast)
│   │   ├── pages/               # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── operations/      # Stock operations pages
│   │   │   └── settings/        # Settings pages
│   │   ├── services/            # API service layer
│   │   ├── utils/               # Helper functions
│   │   ├── App.jsx              # Main app component
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global styles
│   ├── package.json
│   ├── vite.config.js           # Vite configuration
│   ├── tailwind.config.js       # Tailwind CSS configuration
│   └── README.md
│
├── QUICKSTART.md                # Quick start guide
├── INTEGRATION_COMPLETE.md      # Integration documentation
└── README.md                    # This file
```

---

## 🛠️ Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **express-validator** - Input validation
- **Helmet** - Security headers
- **node-cron** - Background job scheduling
- **Nodemailer** - Email notifications

### Frontend
- **React 18.3** - UI library
- **React Router 6** - Client-side routing
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Vite** - Fast build tool
- **Lucide React** - Icon library
- **Recharts** - Data visualization
- **Axios** - HTTP client

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Send OTP for password reset
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/reset-password` - Reset password with token
- `GET /api/auth/me` - Get current user profile

#### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/trends` - Get movement trends
- `GET /api/dashboard/top-products` - Get top performing products

#### Products
- `GET /api/products` - Get all products (paginated, searchable)
- `GET /api/products/:id` - Get single product with warehouse stocks
- `POST /api/products` - Create new product (multipart/form-data)
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/:id/stock-history` - Get product stock movement history

#### Warehouses
- `GET /api/warehouses` - Get all warehouses
- `GET /api/warehouses/:id` - Get single warehouse with products
- `POST /api/warehouses` - Create new warehouse
- `PUT /api/warehouses/:id` - Update warehouse
- `DELETE /api/warehouses/:id` - Delete warehouse

#### Receipts (Incoming Stock)
- `GET /api/receipts` - Get all receipts
- `GET /api/receipts/:id` - Get single receipt
- `POST /api/receipts` - Create new receipt
- `POST /api/receipts/:id/confirm` - Confirm receipt (updates stock)
- `PUT /api/receipts/:id` - Update receipt
- `DELETE /api/receipts/:id` - Delete receipt

#### Deliveries (Outgoing Stock)
- `GET /api/deliveries` - Get all deliveries
- `GET /api/deliveries/:id` - Get single delivery
- `POST /api/deliveries` - Create new delivery
- `POST /api/deliveries/:id/confirm` - Confirm delivery (updates stock)
- `PUT /api/deliveries/:id` - Update delivery
- `DELETE /api/deliveries/:id` - Delete delivery

#### Transfers (Inter-warehouse)
- `GET /api/transfers` - Get all transfers
- `GET /api/transfers/:id` - Get single transfer
- `POST /api/transfers` - Create new transfer
- `POST /api/transfers/:id/confirm` - Confirm transfer (updates stock)
- `PUT /api/transfers/:id` - Update transfer
- `DELETE /api/transfers/:id` - Delete transfer

#### Adjustments (Stock Corrections)
- `GET /api/adjustments` - Get all adjustments
- `GET /api/adjustments/:id` - Get single adjustment
- `POST /api/adjustments` - Create new adjustment
- `POST /api/adjustments/:id/approve` - Approve adjustment (updates stock)
- `POST /api/adjustments/:id/reject` - Reject adjustment
- `PUT /api/adjustments/:id` - Update adjustment
- `DELETE /api/adjustments/:id` - Delete adjustment

#### Stock Ledger
- `GET /api/stock-ledger` - Get all stock movements (filterable)
- `GET /api/stock-ledger/stats` - Get stock statistics

#### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

#### Notifications
- `GET /api/notifications` - Get all notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/mark-all-read` - Mark all as read

#### Users
- `GET /api/users` - Get all users (Admin/Manager only)
- `PUT /api/users/profile` - Update own profile
- `PUT /api/users/change-password` - Change password
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

For detailed request/response examples, see [Backend API Documentation](./backend/README.md)

---

## 🗄️ Database Schema

### Core Models

#### User
- name, email, password (hashed)
- role: admin, manager, warehouse_staff
- phone, isActive, lastLogin
- assignedWarehouse (for warehouse staff)

#### Product
- name, sku (unique), description
- category (ref), unitPrice, unit
- minStockLevel, maxStockLevel
- totalStock (calculated)
- warehouseStocks[] (warehouse + quantity)
- image, status

#### Warehouse
- name, code (unique)
- address, city, state, country, postalCode
- capacity, currentOccupancy
- manager, status

#### Receipt
- receiptNumber (auto-generated)
- warehouse (ref), supplier, receiptDate
- items[] (product, quantity, unitPrice)
- status: pending, confirmed, cancelled
- confirmedBy, confirmedAt

#### DeliveryOrder
- deliveryNumber (auto-generated)
- warehouse (ref), customer, deliveryDate
- deliveryAddress
- items[] (product, quantity)
- status: pending, confirmed, cancelled

#### InternalTransfer
- transferNumber (auto-generated)
- fromWarehouse (ref), toWarehouse (ref)
- transferDate
- items[] (product, quantity)
- status: pending, in_transit, completed, cancelled

#### InventoryAdjustment
- adjustmentNumber (auto-generated)
- warehouse (ref), adjustmentType: increase/decrease
- reason: damaged, expired, theft, found, correction
- items[] (product, quantity, notes)
- status: pending, approved, rejected
- approvedBy, approvedAt

#### StockLedger
- product (ref), warehouse (ref)
- referenceType: receipt, delivery, transfer_out, transfer_in, adjustment
- referenceNumber, referenceId
- quantityChanged (+ or -)
- quantityBefore, quantityAfter
- performedBy (ref), reason

#### Notification
- user (ref), type, title, message
- relatedModel, relatedId
- isRead, readAt

#### Category
- name, description

---

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs with salt rounds
- **Role-Based Access Control**: Admin, Manager, Warehouse Staff roles
- **Input Validation**: express-validator for all inputs
- **MongoDB Sanitization**: Prevent NoSQL injection
- **Rate Limiting**: Prevent brute force attacks
- **Helmet**: Security headers
- **CORS**: Configured cross-origin resource sharing
- **File Upload Validation**: File type and size restrictions

---

## 📊 Business Logic

### Stock Calculation
- Product `totalStock` = sum of all warehouse stocks
- Automatic stock updates on operation confirmation
- Stock level indicators: In Stock, Low Stock, Out of Stock

### Document Numbering
- Auto-generated unique numbers for all operations
- Format: `REC-20240115-001`, `DEL-20240115-001`, etc.

### Stock Ledger
- Every stock movement logged automatically
- Immutable audit trail
- Tracks quantity before/after, performing user, timestamp

### Warehouse Capacity
- Tracks current occupancy vs total capacity
- Color-coded utilization indicators
- Automated capacity warnings

### Low Stock Alerts
- Daily automated job (9:00 AM)
- Creates notifications for products below min level
- Email notifications (if configured)

---

## 🎨 UI Components

### Reusable Components
- **Button**: Primary, secondary, success, danger variants with icons
- **Input**: Standard input with label, validation states
- **Dropdown**: Searchable select with custom styling
- **Card**: Container with optional hover effects
- **Badge**: Status indicators with multiple variants
- **Modal**: Flexible dialog with sizes (sm, md, lg, xl)
- **Table**: Sortable, paginated data tables
- **Pagination**: Page navigation with item count
- **Skeleton**: Loading placeholders
- **Toast**: Temporary notifications (success, error, warning, info)

### Layout Components
- **Sidebar**: Collapsible navigation with role-based menu items
- **TopBar**: User profile, notifications, mobile menu toggle
- **Layout**: Main wrapper with sidebar + content area

---

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Render)

1. Set environment variables on your hosting platform
2. Ensure MongoDB connection string is updated
3. Set `NODE_ENV=production`
4. Deploy backend code
5. Run database seeder if needed: `npm run seed`

### Frontend Deployment (Vercel/Netlify)

1. Build the production bundle: `npm run build`
2. Set environment variable: `VITE_API_BASE_URL=https://your-api-url.com/api`
3. Deploy the `dist` folder

### Environment Variables

**Backend (.env)**
```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/stockmaster
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
CLIENT_URL=https://your-frontend-url.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@stockmaster.com
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./public/uploads/products
```

**Frontend (.env)**
```env
VITE_API_BASE_URL=https://your-api-url.com/api
```

---

## 🧪 Testing

### Test Credentials (After Seeding)

**Admin Account**
- Email: `admin@stockmaster.com`
- Password: `admin123`
- Access: Full system access

**Manager Account**
- Email: `manager@stockmaster.com`
- Password: `manager123`
- Access: Operations and product management

**Warehouse Staff**
- Email: `staff@stockmaster.com`
- Password: `staff123`
- Access: Limited to assigned warehouse

### Test Data
Running `npm run seed` creates:
- 3 users (admin, manager, staff)
- 5 categories (Electronics, Clothing, Food & Beverage, Office Supplies, Hardware)
- 3 warehouses (Main, North, South)
- 20 sample products with random stock distribution

---

## 🐛 Troubleshooting

### Backend won't start
- ✅ Check if MongoDB is running
- ✅ Verify MONGO_URI in .env
- ✅ Ensure PORT is not in use
- ✅ Check for missing environment variables

### Frontend build errors
- ✅ Delete `node_modules` and `package-lock.json`, reinstall
- ✅ Clear Vite cache: `rm -rf node_modules/.vite`
- ✅ Ensure Node version is 18+

### API connection failed
- ✅ Verify backend is running on correct port
- ✅ Check VITE_API_BASE_URL in frontend
- ✅ Ensure CORS is configured properly
- ✅ Check browser console for detailed errors

### Image upload not working
- ✅ Verify `public/uploads/products` directory exists
- ✅ Check file size limits (default 5MB)
- ✅ Ensure proper file permissions on upload directory

---

## 📈 Future Enhancements

- [ ] Barcode scanning support
- [ ] Mobile app (React Native)
- [ ] Advanced reporting with PDF export
- [ ] Multi-currency support
- [ ] Supplier management module
- [ ] Purchase order workflow
- [ ] Sales analytics dashboard
- [ ] Integration with accounting software
- [ ] Batch/lot tracking
- [ ] Expiry date management
- [ ] Automated reorder points
- [ ] Multi-language support

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style
- Use ESLint for JavaScript linting
- Follow Airbnb JavaScript style guide
- Use Prettier for code formatting
- Write meaningful commit messages

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

**StockMaster Team**
- GitHub: [@yourusername](https://github.com/yourusername)

---

## 📞 Support

For issues, questions, or suggestions:
- 📧 Email: support@stockmaster.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/stockmaster/issues)
- 📖 Documentation: [Wiki](https://github.com/yourusername/stockmaster/wiki)

---

## 🙏 Acknowledgments

- React.js community
- Express.js framework
- MongoDB database
- Tailwind CSS team
- All open-source contributors

---

<div align="center">

**Made with ❤️ by StockMaster Team**

[⬆ Back to Top](#-stockmaster---inventory-management-system)

</div>
