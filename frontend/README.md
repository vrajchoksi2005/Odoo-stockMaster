# StockMaster - Inventory Management System Frontend

A modern, professional inventory management system built with React.js and Tailwind CSS.

## Features

- **Dashboard**: Real-time KPI metrics, recent operations tracking
- **Product Management**: Grid/List view, add/edit products, stock level monitoring
- **Operations Management**:
  - Receipts (Incoming Stock)
  - Delivery Orders (Outgoing Stock)
  - Internal Transfers
  - Inventory Adjustments
  - Move History
- **Warehouse Management**: Multiple warehouse support
- **User Profile Management**: Personal settings and activity tracking
- **Smooth Animations**: Modern UI with transitions and micro-interactions
- **Responsive Design**: Mobile, tablet, and desktop optimized

## Tech Stack

- **React 18.3** - UI library
- **React Router 6** - Navigation
- **Tailwind CSS 3.4** - Styling
- **Lucide React** - Icon library
- **Recharts** - Data visualization
- **Vite** - Build tool

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

4. Preview production build:
```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable components (Button, Card, Input, etc.)
│   └── layout/          # Layout components (Sidebar, TopBar, Layout)
├── pages/               # Page components
│   ├── operations/      # Operations-related pages
│   └── settings/        # Settings pages
├── context/             # React Context providers
├── utils/               # Helper functions
├── App.jsx              # Main app component
├── main.jsx             # Entry point
└── index.css            # Global styles
```

## Key Features

### Authentication
- Login with email/password
- Sign up with validation
- OTP-based password reset
- Smooth transitions and animations

### Dashboard
- 4 KPI metric cards with trend indicators
- Dynamic filters for operations
- Recent operations table with status badges
- Responsive design

### Product Management
- Grid and list view toggle
- Real-time search
- Add/edit products with modal
- Stock level indicators
- Image upload support

### Operations
- Step-by-step receipt creation
- Delivery order management
- Internal stock transfers
- Inventory adjustments with difference calculation
- Complete move history with export

### UI/UX
- Smooth animations and transitions
- Hover effects on interactive elements
- Loading states with skeleton screens
- Toast notifications
- Modal dialogs
- Responsive sidebar with mobile drawer
- Professional color scheme

## Color Palette

- **Primary**: #1e40af (Deep Blue)
- **Success**: #10b981 (Green)
- **Warning**: #f59e0b (Amber)
- **Danger**: #ef4444 (Red)
- **Background**: #f8fafc (Light Gray)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Author

StockMaster Team
