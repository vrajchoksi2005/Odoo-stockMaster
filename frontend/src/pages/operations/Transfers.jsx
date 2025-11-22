import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Plus, Trash2, Package } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Skeleton from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { transfersAPI, productsAPI, warehousesAPI } from '../../services/api';

const Transfers = () => {
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [transfers, setTransfers] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [formData, setFormData] = useState({
    sourceWarehouse: '',
    destinationWarehouse: '',
    transferDate: new Date().toISOString().split('T')[0],
    items: [],
    notes: '',
  });
  const [currentItem, setCurrentItem] = useState({
    product: '',
    quantity: '',
  });
  const { showToast } = useToast();

  useEffect(() => {
    fetchTransfers();
    fetchProducts();
    fetchWarehouses();
  }, []);

  const fetchTransfers = async () => {
    try {
      setLoading(true);
      const response = await transfersAPI.getAll({ limit: 1000 });
      setTransfers(response.data.transfers || []);
    } catch (error) {
      showToast(error.message || 'Failed to fetch transfers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll({ limit: 1000 });
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const response = await warehousesAPI.getAll({ limit: 1000 });
      setWarehouses(response.data.warehouses || []);
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      draft: { variant: 'draft', label: 'Draft' },
      scheduled: { variant: 'warning', label: 'Scheduled' },
      in_transit: { variant: 'info', label: 'In Transit' },
      completed: { variant: 'success', label: 'Completed' },
      canceled: { variant: 'danger', label: 'Canceled' },
    };
    const { variant, label } = config[status] || { variant: 'draft', label: status };
    return <Badge variant={variant}>{label}</Badge>;
  };

  const handleAddItem = () => {
    if (!currentItem.product || !currentItem.quantity) {
      showToast('Please fill all item fields', 'error');
      return;
    }

    const product = products.find(p => p._id === currentItem.product);
    if (!product) {
      showToast('Product not found', 'error');
      return;
    }

    // Check stock availability in source warehouse
    if (formData.sourceWarehouse) {
      const warehouseStock = product.warehouseStocks?.find(ws => {
        const warehouseId = ws.warehouse?._id || ws.warehouse;
        return warehouseId?.toString() === formData.sourceWarehouse;
      });
      
      const availableStock = warehouseStock?.quantity || 0;
      const requestedQty = parseInt(currentItem.quantity);

      if (availableStock < requestedQty) {
        showToast(`Only ${availableStock} units available in source warehouse`, 'error');
        return;
      }
    }

    const newItem = {
      product: currentItem.product,
      productName: product.name,
      productSku: product.sku,
      quantity: parseInt(currentItem.quantity),
    };

    setFormData({
      ...formData,
      items: [...formData.items, newItem],
    });

    setCurrentItem({
      product: '',
      quantity: '',
    });
  };

  const handleRemoveItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const resetForm = () => {
    setFormData({
      sourceWarehouse: '',
      destinationWarehouse: '',
      transferDate: new Date().toISOString().split('T')[0],
      items: [],
      notes: '',
    });
    setCurrentItem({
      product: '',
      quantity: '',
    });
  };

  const handleCreateTransfer = async () => {
    try {
      if (!formData.sourceWarehouse || !formData.destinationWarehouse || formData.items.length === 0) {
        showToast('Please fill all required fields and add at least one item', 'error');
        return;
      }

      if (formData.sourceWarehouse === formData.destinationWarehouse) {
        showToast('Source and destination warehouses must be different', 'error');
        return;
      }

      const transferData = {
        sourceWarehouse: formData.sourceWarehouse,
        destinationWarehouse: formData.destinationWarehouse,
        transferDate: formData.transferDate,
        items: formData.items.map(item => ({
          product: item.product,
          quantity: item.quantity,
        })),
        notes: formData.notes,
      };

      const response = await transfersAPI.create(transferData);
      showToast(response.message || 'Transfer created successfully', 'success');
      setShowModal(false);
      resetForm();
      fetchTransfers();
    } catch (error) {
      console.error('Transfer creation error:', error);
      if (error.errors && Array.isArray(error.errors)) {
        const errorMessages = error.errors.map(e => `${e.field}: ${e.message}`).join(', ');
        showToast(`Validation failed: ${errorMessages}`, 'error');
      } else {
        showToast(error.message || 'Failed to create transfer', 'error');
      }
    }
  };

  const handleConfirmTransfer = async (transferId) => {
    try {
      const response = await transfersAPI.confirm(transferId);
      showToast(response.message || 'Transfer confirmed successfully', 'success');
      fetchTransfers();
    } catch (error) {
      showToast(error.message || 'Failed to confirm transfer', 'error');
    }
  };

  const handleViewDetails = async (transfer) => {
    setSelectedTransfer(transfer);
    setShowDetailsModal(true);
  };
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <ArrowRightLeft className="w-8 h-8 mr-3 text-purple-600" />
              Internal Transfers
            </h1>
            <p className="text-gray-600 mt-1">Transfer stock between warehouses</p>
          </div>
          <Button variant="primary" icon={Plus} onClick={() => setShowModal(true)}>New Transfer</Button>
        </div>
        
        {loading ? (
          <Card>
            <Skeleton height="120px" />
          </Card>
        ) : transfers.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <ArrowRightLeft className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No transfers found. Create your first transfer.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {transfers.map((transfer) => (
              <Card key={transfer._id} hover>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">{transfer.transferNumber}</span>
                    {getStatusBadge(transfer.status)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">From: {transfer.sourceWarehouse?.name || 'N/A'}</p>
                    <p className="text-sm text-gray-600">To: {transfer.destinationWarehouse?.name || 'N/A'}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(transfer.scheduledDate || transfer.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <span className="text-sm text-gray-600">{transfer.items?.length || 0} items</span>
                  </div>
                  {(transfer.status === 'draft' || transfer.status === 'scheduled') && (
                    <Button 
                      variant="success" 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleConfirmTransfer(transfer._id)}
                    >
                      Confirm Transfer
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleViewDetails(transfer)}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
        
        {/* Create Transfer Modal */}
        <Modal 
          isOpen={showModal} 
          onClose={() => {
            setShowModal(false);
            resetForm();
          }} 
          title="Create New Transfer" 
          size="xl"
        >
          <div className="space-y-6">
            {/* Transfer Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Dropdown
                label="Source Warehouse"
                value={formData.sourceWarehouse}
                onChange={(e) => {
                  setFormData({ ...formData, sourceWarehouse: e.target.value, items: [] });
                  setCurrentItem({ product: '', quantity: '' });
                }}
                options={warehouses.map(w => ({ value: w._id, label: w.name }))}
                required
              />
              
              <Dropdown
                label="Destination Warehouse"
                value={formData.destinationWarehouse}
                onChange={(e) => setFormData({ ...formData, destinationWarehouse: e.target.value })}
                options={warehouses
                  .filter(w => w._id !== formData.sourceWarehouse)
                  .map(w => ({ value: w._id, label: w.name }))}
                required
                disabled={!formData.sourceWarehouse}
              />
              
              <Input
                label="Transfer Date"
                type="date"
                name="transferDate"
                value={formData.transferDate}
                onChange={(e) => setFormData({ ...formData, transferDate: e.target.value })}
                required
              />
            </div>

            {/* Add Items Section */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Add Items to Transfer
              </h3>
              
              {!formData.sourceWarehouse && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-yellow-800">Please select source warehouse first to add items</p>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <Dropdown
                  label="Product"
                  value={currentItem.product}
                  onChange={(e) => setCurrentItem({ ...currentItem, product: e.target.value })}
                  options={products
                    .filter(p => {
                      if (!formData.sourceWarehouse) return false;
                      if (!p.warehouseStocks || p.warehouseStocks.length === 0) return false;
                      
                      const stock = p.warehouseStocks.find(ws => {
                        const warehouseId = ws.warehouse?._id || ws.warehouse;
                        return warehouseId?.toString() === formData.sourceWarehouse;
                      });
                      
                      return stock && stock.quantity > 0;
                    })
                    .map(p => {
                      const stock = p.warehouseStocks.find(ws => {
                        const warehouseId = ws.warehouse?._id || ws.warehouse;
                        return warehouseId?.toString() === formData.sourceWarehouse;
                      });
                      return { 
                        value: p._id, 
                        label: `${p.name} (${p.sku}) - Stock: ${stock?.quantity || 0}` 
                      };
                    })}
                  disabled={!formData.sourceWarehouse}
                  placeholder={formData.sourceWarehouse ? "Select a product" : "Select source warehouse first"}
                />
                
                <Input
                  label="Quantity"
                  type="number"
                  name="quantity"
                  value={currentItem.quantity}
                  onChange={(e) => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                  placeholder="0"
                  min="1"
                  disabled={!formData.sourceWarehouse}
                />
                
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleAddItem}
                    className="w-full"
                    disabled={!formData.sourceWarehouse}
                  >
                    Add Item
                  </Button>
                </div>
              </div>

              {/* Items List */}
              {formData.items.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">SKU</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Quantity</th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {formData.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.productName}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.productSku}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right">{item.quantity}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {formData.items.length === 0 && formData.sourceWarehouse && (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No items added yet</p>
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="Additional notes..."
              />
            </div>
            
            {/* Actions */}
            <div className="flex space-x-3 pt-4 border-t">
              <Button 
                type="button"
                variant="primary" 
                className="flex-1"
                onClick={handleCreateTransfer}
                disabled={formData.items.length === 0}
              >
                Create Transfer
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>

        {/* Transfer Details Modal */}
        {selectedTransfer && (
          <Modal
            isOpen={showDetailsModal}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedTransfer(null);
            }}
            title="Transfer Details"
            size="xl"
          >
            <div className="space-y-6">
              {/* Transfer Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Transfer Number</p>
                  <p className="text-base font-semibold text-gray-900">{selectedTransfer.transferNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <div className="mt-1">{getStatusBadge(selectedTransfer.status)}</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">From Warehouse</p>
                  <p className="text-base text-gray-900">{selectedTransfer.sourceWarehouse?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">To Warehouse</p>
                  <p className="text-base text-gray-900">{selectedTransfer.destinationWarehouse?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Scheduled Date</p>
                  <p className="text-base text-gray-900">
                    {new Date(selectedTransfer.scheduledDate || selectedTransfer.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Created By</p>
                  <p className="text-base text-gray-900">{selectedTransfer.createdBy?.name || 'N/A'}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Transfer Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">SKU</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Quantity</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {selectedTransfer.items?.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.product?.name || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.product?.sku || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">{item.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedTransfer.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Notes</p>
                  <p className="text-base text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedTransfer.notes}</p>
                </div>
              )}

              {/* Action */}
              {(selectedTransfer.status === 'draft' || selectedTransfer.status === 'scheduled') && (
                <div className="flex space-x-3 pt-4 border-t">
                  <Button
                    variant="success"
                    className="flex-1"
                    onClick={() => {
                      handleConfirmTransfer(selectedTransfer._id);
                      setShowDetailsModal(false);
                      setSelectedTransfer(null);
                    }}
                  >
                    Confirm Transfer
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowDetailsModal(false);
                      setSelectedTransfer(null);
                    }}
                  >
                    Close
                  </Button>
                </div>
              )}
            </div>
          </Modal>
        )}
      </div>
    </Layout>
  );
};

export default Transfers;
