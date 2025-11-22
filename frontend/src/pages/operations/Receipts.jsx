import React, { useState, useEffect } from 'react';
import { Plus, ArrowDownToLine, Calendar, CheckCircle, Trash2, Package } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Skeleton from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { receiptsAPI, productsAPI, warehousesAPI } from '../../services/api';

const Receipts = () => {
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [formData, setFormData] = useState({
    supplier: '',
    receiptDate: new Date().toISOString().split('T')[0],
    purchaseOrder: '',
    warehouse: '',
    items: [],
    notes: '',
  });
  const [currentItem, setCurrentItem] = useState({
    product: '',
    quantity: '',
    unitPrice: '',
  });
  const { showToast } = useToast();

  useEffect(() => {
    fetchReceipts();
    fetchProducts();
    fetchWarehouses();
  }, []);

  const fetchReceipts = async () => {
    try {
      setLoading(true);
      const response = await receiptsAPI.getAll();
      setReceipts(response.data.receipts || []);
    } catch (error) {
      showToast(error.message || 'Failed to fetch receipts', 'error');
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
      pending: { variant: 'warning', label: 'Pending' },
      confirmed: { variant: 'success', label: 'Confirmed' },
      waiting: { variant: 'warning', label: 'Waiting' },
      ready: { variant: 'info', label: 'Ready' },
      done: { variant: 'success', label: 'Done' },
      canceled: { variant: 'danger', label: 'Canceled' },
    };
    const { variant, label } = config[status] || { variant: 'draft', label: status };
    return <Badge variant={variant}>{label}</Badge>;
  };

  const handleAddItem = () => {
    if (!currentItem.product || !currentItem.quantity || !currentItem.unitPrice) {
      showToast('Please fill all item fields', 'error');
      return;
    }

    const product = products.find(p => p._id === currentItem.product);
    if (!product) {
      showToast('Product not found', 'error');
      return;
    }

    const quantity = parseInt(currentItem.quantity);
    const unitPrice = parseFloat(currentItem.unitPrice);
    const totalPrice = quantity * unitPrice;

    const newItem = {
      product: currentItem.product,
      productName: product.name,
      productSku: product.sku,
      quantity: quantity,
      unitPrice: unitPrice,
      totalPrice: totalPrice,
    };

    setFormData({
      ...formData,
      items: [...formData.items, newItem],
    });

    setCurrentItem({
      product: '',
      quantity: '',
      unitPrice: '',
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
      supplier: '',
      receiptDate: new Date().toISOString().split('T')[0],
      purchaseOrder: '',
      warehouse: '',
      items: [],
      notes: '',
    });
    setCurrentItem({
      product: '',
      quantity: '',
      unitPrice: '',
    });
  };

  const handleCreateReceipt = async () => {
    try {
      if (!formData.supplier || !formData.warehouse || formData.items.length === 0) {
        showToast('Please fill all required fields and add at least one item', 'error');
        return;
      }

      const receiptData = {
        supplier: formData.supplier,
        receiptDate: formData.receiptDate,
        purchaseOrder: formData.purchaseOrder,
        warehouse: formData.warehouse,
        items: formData.items.map(item => ({
          product: item.product,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        notes: formData.notes,
      };

      const response = await receiptsAPI.create(receiptData);
      showToast(response.message || 'Receipt created successfully', 'success');
      setShowModal(false);
      resetForm();
      fetchReceipts();
    } catch (error) {
      console.error('Receipt creation error:', error);
      if (error.errors && Array.isArray(error.errors)) {
        const errorMessages = error.errors.map(e => `${e.field}: ${e.message}`).join(', ');
        showToast(`Validation failed: ${errorMessages}`, 'error');
      } else {
        showToast(error.message || 'Failed to create receipt', 'error');
      }
    }
  };

  const handleConfirmReceipt = async (receiptId) => {
    try {
      const response = await receiptsAPI.confirm(receiptId);
      showToast(response.message || 'Receipt confirmed successfully', 'success');
      fetchReceipts();
    } catch (error) {
      showToast(error.message || 'Failed to confirm receipt', 'error');
    }
  };

  const handleViewDetails = (receipt) => {
    setSelectedReceipt(receipt);
    setShowDetailsModal(true);
  };
  
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <ArrowDownToLine className="w-8 h-8 mr-3 text-emerald-600" />
              Receipts
            </h1>
            <p className="text-gray-600 mt-1">Manage incoming stock receipts</p>
          </div>
          <Button variant="success" icon={Plus} onClick={() => setShowModal(true)}>
            New Receipt
          </Button>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <Skeleton height="120px" />
              </Card>
            ))}
          </div>
        ) : receipts.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <ArrowDownToLine className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No receipts found. Create your first receipt.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {receipts.map((receipt) => (
              <Card key={receipt._id} hover>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">{receipt.receiptNumber}</span>
                    {getStatusBadge(receipt.status)}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-900">
                      {receipt.supplier?.name || receipt.supplier}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <Calendar className="w-4 h-4 mr-1" />
                      {receipt.scheduledDate 
                        ? new Date(receipt.scheduledDate).toLocaleDateString()
                        : new Date(receipt.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <span className="text-sm text-gray-600">{receipt.items?.length || 0} items</span>
                    <span className="text-sm text-gray-600">{receipt.warehouse?.name || 'N/A'}</span>
                  </div>
                  {(receipt.status === 'waiting' || receipt.status === 'ready') && (
                    <Button 
                      variant="success" 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleConfirmReceipt(receipt._id)}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Confirm Receipt
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleViewDetails(receipt)}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
        
        {/* Create Receipt Modal */}
        <Modal 
          isOpen={showModal} 
          onClose={() => {
            setShowModal(false);
            resetForm();
          }} 
          title="Create New Receipt" 
          size="xl"
        >
          <div className="space-y-6">
            {/* Receipt Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Supplier Name"
                name="supplier"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="Enter supplier name"
                required
              />
              
              <Dropdown
                label="Warehouse"
                value={formData.warehouse}
                onChange={(e) => setFormData({ ...formData, warehouse: e.target.value })}
                options={warehouses.map(w => ({ value: w._id, label: w.name }))}
                required
              />
              
              <Input
                label="Receipt Date"
                type="date"
                name="receiptDate"
                value={formData.receiptDate}
                onChange={(e) => setFormData({ ...formData, receiptDate: e.target.value })}
                required
              />
              
              <Input
                label="Purchase Order #"
                name="purchaseOrder"
                value={formData.purchaseOrder}
                onChange={(e) => setFormData({ ...formData, purchaseOrder: e.target.value })}
                placeholder="PO-12345"
              />
            </div>

            {/* Add Items Section */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Add Items
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                <Dropdown
                  label="Product"
                  value={currentItem.product}
                  onChange={(e) => setCurrentItem({ ...currentItem, product: e.target.value })}
                  options={products.map(p => ({ 
                    value: p._id, 
                    label: `${p.name} (${p.sku})` 
                  }))}
                />
                
                <Input
                  label="Quantity"
                  type="number"
                  name="quantity"
                  value={currentItem.quantity}
                  onChange={(e) => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                  placeholder="0"
                  min="1"
                />
                
                <Input
                  label="Unit Price"
                  type="number"
                  name="unitPrice"
                  value={currentItem.unitPrice}
                  onChange={(e) => setCurrentItem({ ...currentItem, unitPrice: e.target.value })}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
                
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleAddItem}
                    className="w-full"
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
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Unit Price</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Total</th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {formData.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.productName}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.productSku}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right">{item.quantity}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right">₹{item.unitPrice.toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">₹{item.totalPrice.toFixed(2)}</td>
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
                      <tr className="bg-gray-50">
                        <td colSpan="4" className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                          Total Amount:
                        </td>
                        <td className="px-4 py-3 text-sm font-bold text-gray-900 text-right">
                          ₹{formData.items.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2)}
                        </td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {formData.items.length === 0 && (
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
                onClick={handleCreateReceipt}
                disabled={formData.items.length === 0}
              >
                Create Receipt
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

        {/* Receipt Details Modal */}
        {selectedReceipt && (
          <Modal
            isOpen={showDetailsModal}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedReceipt(null);
            }}
            title="Receipt Details"
            size="xl"
          >
            <div className="space-y-6">
              {/* Receipt Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Receipt Number</p>
                  <p className="text-base font-semibold text-gray-900">{selectedReceipt.receiptNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <div className="mt-1">{getStatusBadge(selectedReceipt.status)}</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Supplier</p>
                  <p className="text-base text-gray-900">{selectedReceipt.supplier?.name || selectedReceipt.supplier}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Warehouse</p>
                  <p className="text-base text-gray-900">{selectedReceipt.warehouse?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Receipt Date</p>
                  <p className="text-base text-gray-900">
                    {new Date(selectedReceipt.scheduledDate || selectedReceipt.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Purchase Order</p>
                  <p className="text-base text-gray-900">{selectedReceipt.purchaseOrder || 'N/A'}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Receipt Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">SKU</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Quantity</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Unit Price</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {selectedReceipt.items?.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.product?.name || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.product?.sku || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">{item.quantityOrdered || item.quantity}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right">₹{(item.unitPrice || 0).toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">₹{((item.quantityOrdered || item.quantity) * (item.unitPrice || 0)).toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50">
                        <td colSpan="4" className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">Total Amount:</td>
                        <td className="px-4 py-3 text-sm font-bold text-gray-900 text-right">
                          ₹{selectedReceipt.items?.reduce((sum, item) => sum + ((item.quantityOrdered || item.quantity) * (item.unitPrice || 0)), 0).toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedReceipt.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Notes</p>
                  <p className="text-base text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedReceipt.notes}</p>
                </div>
              )}

              {/* Action */}
              {(selectedReceipt.status === 'waiting' || selectedReceipt.status === 'ready') && (
                <div className="flex space-x-3 pt-4 border-t">
                  <Button
                    variant="success"
                    className="flex-1"
                    onClick={() => {
                      handleConfirmReceipt(selectedReceipt._id);
                      setShowDetailsModal(false);
                      setSelectedReceipt(null);
                    }}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Confirm Receipt
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowDetailsModal(false);
                      setSelectedReceipt(null);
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

export default Receipts;
