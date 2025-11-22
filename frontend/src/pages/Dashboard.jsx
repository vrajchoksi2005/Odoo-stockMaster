import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, ArrowDownToLine, ArrowUpFromLine, TrendingUp, TrendingDown, Eye, Edit, Trash2 } from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Dropdown from '../components/common/Dropdown';
import Layout from '../components/layout/Layout';
import Skeleton from '../components/common/Skeleton';
import { dashboardAPI, stockLedgerAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

const Dashboard = () => {
  const { showToast } = useToast();
  const [filters, setFilters] = useState({
    documentType: '',
    status: '',
    warehouse: '',
  });
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentMovements, setRecentMovements] = useState([]);
  
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getStats();
      setStats(response.data.stats);
      setRecentMovements(response.data.recentMovements || []);
    } catch (error) {
      showToast(error.message || 'Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };
  
  // KPI Data from API
  const kpiData = stats ? [
    {
      title: 'Total Products in Stock',
      value: stats.totalProducts?.toString() || '0',
      change: '+12.5%',
      trend: 'up',
      icon: Package,
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Low Stock / Out of Stock',
      value: `${stats.lowStockCount || 0} / ${stats.outOfStockCount || 0}`,
      change: stats.lowStockCount > 0 ? `+${stats.lowStockCount}` : '0',
      trend: stats.lowStockCount > 0 ? 'up' : 'down',
      icon: AlertTriangle,
      bgColor: 'bg-amber-100',
      iconColor: 'text-amber-600',
      alert: stats.lowStockCount > 0,
    },
    {
      title: 'Active Warehouses',
      value: stats.totalWarehouses?.toString() || '0',
      change: '0',
      trend: 'neutral',
      icon: Package,
      bgColor: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
    },
    {
      title: 'Total Stock Value',
      value: `₹${(stats.totalStockValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: '+8.2%',
      trend: 'up',
      icon: TrendingUp,
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
  ] : [];
  
  const documentTypeOptions = [
    { value: 'receipt', label: 'Receipts' },
    { value: 'delivery', label: 'Deliveries' },
    { value: 'adjustment', label: 'Adjustments' },
    { value: 'transfer', label: 'Transfers' },
  ];
  
  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'waiting', label: 'Waiting' },
    { value: 'ready', label: 'Ready' },
    { value: 'done', label: 'Done' },
    { value: 'canceled', label: 'Canceled' },
  ];
  
  const warehouseOptions = [
    { value: 'main', label: 'Main Warehouse' },
    { value: 'branch-a', label: 'Branch A' },
    { value: 'branch-b', label: 'Branch B' },
  ];
  
  const getStatusBadge = (status) => {
    const variants = {
      draft: 'draft',
      waiting: 'waiting',
      ready: 'ready',
      done: 'done',
      canceled: 'canceled',
    };
    return <Badge variant={variants[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };
  
  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your inventory.</p>
        </div>
        
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, index) => (
              <Card key={index}>
                <Skeleton height="120px" />
              </Card>
            ))
          ) : (
            kpiData.map((kpi, index) => (
              <Card key={index} hover className="relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 mb-2">{kpi.title}</p>
                    <h3 className="text-3xl font-bold text-gray-900 mb-2">{kpi.value}</h3>
                    <div className="flex items-center space-x-2">
                      {kpi.trend === 'up' ? (
                        <TrendingUp className={`w-4 h-4 ${kpi.alert ? 'text-danger' : 'text-success'}`} />
                      ) : kpi.trend === 'down' ? (
                        <TrendingDown className="w-4 h-4 text-success" />
                      ) : null}
                      <span className={`text-sm font-medium ${kpi.alert ? 'text-danger' : 'text-success'}`}>
                        {kpi.change}
                      </span>
                      <span className="text-xs text-gray-500">vs last month</span>
                    </div>
                  </div>
                  <div className={`${kpi.bgColor} w-14 h-14 rounded-full flex items-center justify-center`}>
                    <kpi.icon className={`w-7 h-7 ${kpi.iconColor}`} />
                  </div>
                </div>
                {kpi.alert && (
                  <div className="absolute top-0 right-0 w-2 h-full bg-amber-500" />
                )}
              </Card>
            ))
          )}
        </div>
        
        {/* Filters */}
        <Card>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <h2 className="text-xl font-semibold text-gray-900">Recent Operations</h2>
            <div className="flex flex-wrap gap-3">
              <Dropdown
                value={filters.documentType}
                onChange={(e) => setFilters({ ...filters, documentType: e.target.value })}
                options={documentTypeOptions}
                placeholder="Document Type"
                className="w-full sm:w-48"
              />
              <Dropdown
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                options={statusOptions}
                placeholder="Status"
                className="w-full sm:w-40"
              />
              <Dropdown
                value={filters.warehouse}
                onChange={(e) => setFilters({ ...filters, warehouse: e.target.value })}
                options={warehouseOptions}
                placeholder="Warehouse"
                className="w-full sm:w-48"
              />
            </div>
          </div>
        </Card>
        
        {/* Recent Operations Table */}
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Warehouse
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  Array(5).fill(0).map((_, index) => (
                    <tr key={index}>
                      <td colSpan="8" className="px-6 py-4">
                        <Skeleton height="40px" />
                      </td>
                    </tr>
                  ))
                ) : recentMovements.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                      No recent operations found
                    </td>
                  </tr>
                ) : (
                  recentMovements.map((movement, index) => (
                    <tr
                      key={movement._id}
                      className={`transition-colors duration-200 ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      } hover:bg-blue-50`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {movement.reference || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {movement.movementType}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {movement.product?.name || 'Unknown Product'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {movement.quantity > 0 ? '+' : ''}{movement.quantity}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {movement.warehouse?.name || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={movement.quantity > 0 ? 'done' : 'waiting'}>
                          {movement.quantity > 0 ? 'In' : 'Out'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(movement.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing <span className="font-medium">1</span> to <span className="font-medium">6</span> of{' '}
              <span className="font-medium">50</span> results
            </p>
            <div className="flex space-x-2">
              <Button variant="secondary" size="sm">
                Previous
              </Button>
              <Button variant="primary" size="sm">
                Next
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
