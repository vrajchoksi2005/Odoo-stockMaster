import React, { useState, useEffect } from 'react';
import { History, Download } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Skeleton from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { stockLedgerAPI } from '../../services/api';

const MoveHistory = () => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const { showToast } = useToast();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await stockLedgerAPI.getAll({ limit: 50 });
      setHistory(response.data.entries || []);
    } catch (error) {
      showToast(error.message || 'Failed to fetch move history', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getMovementTypeBadge = (type) => {
    const variants = { 
      receipt: 'success', 
      delivery: 'warning', 
      transfer_in: 'primary', 
      transfer_out: 'draft',
      adjustment: 'danger' 
    };
    return <Badge variant={variants[type] || 'draft'}>{type?.replace('_', ' ').toUpperCase()}</Badge>;
  };
  
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <History className="w-8 h-8 mr-3 text-indigo-600" />
              Move History
            </h1>
            <p className="text-gray-600 mt-1">Track all inventory movements</p>
          </div>
          <Button variant="outline" icon={Download}>
            Export to CSV
          </Button>
        </div>
        
        {loading ? (
          <Card>
            <Skeleton height="300px" />
          </Card>
        ) : history.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No movement history found.</p>
            </div>
          </Card>
        ) : (
          <Card padding={false}>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Product</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Warehouse</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Quantity</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Date & Time</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">User</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {history.map((item, index) => (
                    <tr key={item._id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50`}>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.product?.name || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{item.warehouse?.name || 'N/A'}</td>
                      <td className="px-6 py-4">{getMovementTypeBadge(item.movementType)}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {item.quantityChanged > 0 ? `+${item.quantityChanged}` : item.quantityChanged}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{item.performedBy?.name || 'System'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default MoveHistory;
