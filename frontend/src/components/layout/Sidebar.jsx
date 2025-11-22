import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Package, 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  FileText, 
  ArrowRightLeft,
  History,
  Settings, 
  Warehouse,
  User, 
  LogOut,
  ChevronDown,
  Menu,
  X
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [operationsOpen, setOperationsOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const menuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/products', icon: Package, label: 'Products' },
  ];
  
  const operationsItems = [
    { path: '/operations/receipts', icon: ArrowDownToLine, label: 'Receipts' },
    { path: '/operations/deliveries', icon: ArrowUpFromLine, label: 'Delivery Orders' },
    { path: '/operations/adjustments', icon: FileText, label: 'Inventory Adjustment' },
    { path: '/operations/transfers', icon: ArrowRightLeft, label: 'Internal Transfers' },
    { path: '/operations/history', icon: History, label: 'Move History' },
  ];
  
  const settingsItems = [
    { path: '/settings/warehouses', icon: Warehouse, label: 'Warehouse' },
  ];
  
  const isActive = (path) => location.pathname === path;
  
  const NavItem = ({ item, isSubmenu = false }) => (
    <Link
      to={item.path}
      className={`flex items-center px-4 py-3 rounded-lg transition-all duration-300 group ${
        isActive(item.path)
          ? 'bg-primary text-white shadow-md border-l-4 border-primary-dark'
          : 'text-gray-700 hover:bg-gray-100 hover:translate-x-2'
      } ${isSubmenu ? 'pl-12' : ''}`}
    >
      <item.icon className={`w-5 h-5 ${isSubmenu ? 'mr-3' : 'mr-4'}`} />
      <span className="font-medium">{item.label}</span>
    </Link>
  );
  
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <Link to="/dashboard" className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-dark rounded-lg flex items-center justify-center shadow-lg">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">StockMaster</h1>
            <p className="text-xs text-gray-500">Inventory System</p>
          </div>
        </Link>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item, index) => (
          <NavItem key={index} item={item} />
        ))}
        
        {/* Operations Section */}
        <div className="pt-2">
          <button
            onClick={() => setOperationsOpen(!operationsOpen)}
            className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-300"
          >
            <span className="font-semibold">Operations</span>
            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${operationsOpen ? 'rotate-180' : ''}`} />
          </button>
          {operationsOpen && (
            <div className="mt-1 space-y-1 animate-slideDown">
              {operationsItems.map((item, index) => (
                <NavItem key={index} item={item} isSubmenu />
              ))}
            </div>
          )}
        </div>
        
        {/* Settings Section */}
        <div className="pt-2">
          <button
            onClick={() => setSettingsOpen(!settingsOpen)}
            className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-300"
          >
            <div className="flex items-center">
              <Settings className="w-5 h-5 mr-4" />
              <span className="font-semibold">Settings</span>
            </div>
            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${settingsOpen ? 'rotate-180' : ''}`} />
          </button>
          {settingsOpen && (
            <div className="mt-1 space-y-1 animate-slideDown">
              {settingsItems.map((item, index) => (
                <NavItem key={index} item={item} isSubmenu />
              ))}
            </div>
          )}
        </div>
      </nav>
      
      {/* Bottom Section */}
      <div className="p-4 border-t border-gray-200 space-y-2">
        <Link
          to="/profile"
          className={`flex items-center px-4 py-3 rounded-lg transition-all duration-300 ${
            isActive('/profile')
              ? 'bg-primary text-white'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <User className="w-5 h-5 mr-4" />
          <span className="font-medium">My Profile</span>
        </Link>
        <button
          onClick={() => {/* Add logout logic */}}
          className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300"
        >
          <LogOut className="w-5 h-5 mr-4" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
  
  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
      
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:left-0 lg:top-0 lg:h-screen lg:w-64 bg-white border-r border-gray-200 shadow-lg z-40">
        <SidebarContent />
      </aside>
      
      {/* Mobile Sidebar */}
      {isOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fadeIn"
            onClick={() => setIsOpen(false)}
          />
          <aside className="lg:hidden fixed left-0 top-0 h-screen w-64 bg-white shadow-2xl z-50 animate-slideInRight">
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
};

export default Sidebar;
