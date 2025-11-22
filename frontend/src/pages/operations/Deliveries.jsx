import React, { useState, useEffect } from 'react';
import { ArrowUpFromLine, Calendar, Plus, Trash2, Package, Truck } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Skeleton from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { deliveriesAPI, productsAPI, warehousesAPI } from '../../services/api';

const Deliveries = () => {
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveries, setDeliveries] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [formData, setFormData] = useState({
    customer: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    deliveryAddress: '',
    warehouse: '',
    items: [],
    notes: '',
  });
  const [currentItem, setCurrentItem] = useState({
    product: '',
    quantity: '',
  });
  const { showToast } = useToast();

  useEffect(() => {
    fetchDeliveries();
    fetchProducts();
    fetchWarehouses();
  }, []);

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      const response = await deliveriesAPI.getAll({ limit: 1000 });
      setDeliveries(response.data.deliveries || []);
    } catch (error) {
      showToast(error.message || 'Failed to fetch deliveries', 'error');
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
      waiting: { variant: 'warning', label: 'Waiting' },
      picking: { variant: 'info', label: 'Picking' },
      packing: { variant: 'info', label: 'Packing' },
      ready: { variant: 'primary', label: 'Ready' },
      shipped: { variant: 'success', label: 'Shipped' },
      delivered: { variant: 'success', label: 'Delivered' },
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

    // Check stock availability
    const warehouseStock = product.warehouseStocks?.find(ws => {
      const warehouseId = ws.warehouse?._id || ws.warehouse;
      return warehouseId?.toString() === formData.warehouse;
    });
    
    const availableStock = warehouseStock?.quantity || 0;
    const requestedQty = parseInt(currentItem.quantity);

    if (availableStock < requestedQty) {
      showToast(`Only ${availableStock} units available in selected warehouse`, 'error');
      return;
    }

    const newItem = {
      product: currentItem.product,
      productName: product.name,
      productSku: product.sku,
      quantity: requestedQty,
      availableStock: availableStock,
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
      customer: '',
      deliveryDate: new Date().toISOString().split('T')[0],
      deliveryAddress: '',
      warehouse: '',
      items: [],
      notes: '',
    });
    setCurrentItem({
      product: '',
      quantity: '',
    });
  };

  const handleCreateDelivery = async () => {
    try {
      if (!formData.customer || !formData.warehouse || !formData.deliveryAddress || formData.items.length === 0) {
        showToast('Please fill all required fields and add at least one item', 'error');
        return;
      }

      const deliveryData = {
        customer: formData.customer,
        deliveryDate: formData.deliveryDate,
        deliveryAddress: formData.deliveryAddress,
        warehouse: formData.warehouse,
        items: formData.items.map(item => ({
          product: item.product,
          quantity: item.quantity,
        })),
        notes: formData.notes,
      };

      const response = await deliveriesAPI.create(deliveryData);
      showToast(response.message || 'Delivery created successfully', 'success');
      setShowModal(false);
      resetForm();
      fetchDeliveries();
    } catch (error) {
      console.error('Delivery creation error:', error);
      if (error.errors && Array.isArray(error.errors)) {
        const errorMessages = error.errors.map(e => `${e.field}: ${e.message}`).join(', ');
        showToast(`Validation failed: ${errorMessages}`, 'error');
      } else {
        showToast(error.message || 'Failed to create delivery', 'error');
      }
    }
  };

  const handleConfirmDelivery = async (deliveryId) => {
    try {
      const response = await deliveriesAPI.confirm(deliveryId);
      showToast(response.message || 'Delivery confirmed successfully', 'success');
      fetchDeliveries();
    } catch (error) {
      showToast(error.message || 'Failed to confirm delivery', 'error');
    }
  };

  const handleViewDetails = (delivery) => {
    setSelectedDelivery(delivery);
    setShowDetailsModal(true);
  };
  
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <ArrowUpFromLine className="w-8 h-8 mr-3 text-orange-600" />
              Delivery Orders
            </h1>
            <p className="text-gray-600 mt-1">Manage outgoing deliveries</p>
          </div>
          <Button variant="warning" icon={Plus} onClick={() => setShowModal(true)}>New Delivery</Button>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <Skeleton height="120px" />
              </Card>
            ))}
          </div>
        ) : deliveries.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <ArrowUpFromLine className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No deliveries found. Create your first delivery.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {deliveries.map((delivery) => (
              <Card key={delivery._id} hover>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">{delivery.deliveryNumber}</span>
                    {getStatusBadge(delivery.status)}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-900">
                      {delivery.customer?.name || delivery.customer}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <Calendar className="w-4 h-4 mr-1" />
                      {delivery.scheduledDate 
                        ? new Date(delivery.scheduledDate).toLocaleDateString()
                        : delivery.deliveryDate
                        ? new Date(delivery.deliveryDate).toLocaleDateString()
                        : new Date(delivery.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <span className="text-sm text-gray-600">{delivery.items?.length || 0} items</span>
                    <span className="text-sm text-gray-600">{delivery.warehouse?.name || 'N/A'}</span>
                  </div>
                  {(delivery.status === 'waiting' || delivery.status === 'ready') && (
                    <Button 
                      variant="warning" 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleConfirmDelivery(delivery._id)}
                    >
                      <Truck className="w-4 h-4 mr-1" />
                      Confirm & Ship
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleViewDetails(delivery)}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
        
        {/* Create Delivery Modal */}
        <Modal 
          isOpen={showModal} 
          onClose={() => {
            setShowModal(false);
            resetForm();
          }} 
          title="Create New Delivery" 
          size="xl"
        >
          <div className="space-y-6">
            {/* Delivery Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Customer Name"
                name="customer"
                value={formData.customer}
                onChange={(e) => setFormData({ ...formData, customer: e.target.value })}
                placeholder="Enter customer name"
                required
              />
              
              <Dropdown
                label="Warehouse"
                value={formData.warehouse}
                onChange={(e) => {
                  setFormData({ ...formData, warehouse: e.target.value, items: [] });
                  setCurrentItem({ product: '', quantity: '' });
                }}
                options={warehouses.map(w => ({ value: w._id, label: w.name }))}
                required
              />
              
              <Input
                label="Delivery Date"
                type="date"
                name="deliveryDate"
                value={formData.deliveryDate}
                onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                required
              />
              
              <Input
                label="Delivery Address"
                name="deliveryAddress"
                value={formData.deliveryAddress}
                onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                placeholder="123 Main St, City"
                required
              />
            </div>

            {/* Add Items Section */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Add Items
              </h3>
              
              {!formData.warehouse && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-yellow-800">Please select a warehouse first to add items</p>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <Dropdown
                  label="Product"
                  value={currentItem.product}
                  onChange={(e) => setCurrentItem({ ...currentItem, product: e.target.value })}
                  options={products
                    .filter(p => {
                      if (!formData.warehouse) return false;
                      if (!p.warehouseStocks || p.warehouseStocks.length === 0) return false;
                      
                      const stock = p.warehouseStocks.find(ws => {
                        const warehouseId = ws.warehouse?._id || ws.warehouse;
                        return warehouseId?.toString() === formData.warehouse;
                      });
                      
                      return stock && stock.quantity > 0;
                    })
                    .map(p => {
                      const stock = p.warehouseStocks.find(ws => {
                        const warehouseId = ws.warehouse?._id || ws.warehouse;
                        return warehouseId?.toString() === formData.warehouse;
                      });
                      return { 
                        value: p._id, 
                        label: `${p.name} (${p.sku}) - Stock: ${stock?.quantity || 0}` 
                      };
                    })}
                  disabled={!formData.warehouse}
                  placeholder={formData.warehouse ? "Select a product" : "Select warehouse first"}
                />
                
                <Input
                  label="Quantity"
                  type="number"
                  name="quantity"
                  value={currentItem.quantity}
                  onChange={(e) => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                  placeholder="0"
                  min="1"
                  disabled={!formData.warehouse}
                />
                
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleAddItem}
                    className="w-full"
                    disabled={!formData.warehouse}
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
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Available</th>
                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {formData.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.productName}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.productSku}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right">{item.quantity}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 text-right">{item.availableStock}</td>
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

              {formData.items.length === 0 && formData.warehouse && (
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
                onClick={handleCreateDelivery}
                disabled={formData.items.length === 0}
              >
                Create Delivery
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

        {/* Delivery Details Modal */}
        {selectedDelivery && (
          <Modal
            isOpen={showDetailsModal}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedDelivery(null);
            }}
            title="Delivery Order Details"
            size="xl"
          >
            <div className="space-y-6">
              {/* Delivery Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Delivery Number</p>
                  <p className="text-base font-semibold text-gray-900">{selectedDelivery.deliveryNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <div className="mt-1">{getStatusBadge(selectedDelivery.status)}</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Customer</p>
                  <p className="text-base text-gray-900">{selectedDelivery.customer?.name || selectedDelivery.customer}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Warehouse</p>
                  <p className="text-base text-gray-900">{selectedDelivery.warehouse?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Delivery Date</p>
                  <p className="text-base text-gray-900">
                    {new Date(selectedDelivery.scheduledDate || selectedDelivery.deliveryDate || selectedDelivery.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Delivery Address</p>
                  <p className="text-base text-gray-900">{selectedDelivery.deliveryAddress || 'N/A'}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Delivery Items</h3>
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
                      {selectedDelivery.items?.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.product?.name || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.product?.sku || 'N/A'}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">{item.quantityOrdered || item.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedDelivery.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Notes</p>
                  <p className="text-base text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedDelivery.notes}</p>
                </div>
              )}

              {/* Action */}
              {(selectedDelivery.status === 'waiting' || selectedDelivery.status === 'ready') && (
                <div className="flex space-x-3 pt-4 border-t">
                  <Button
                    variant="warning"
                    className="flex-1"
                    onClick={() => {
                      handleConfirmDelivery(selectedDelivery._id);
                      setShowDetailsModal(false);
                      setSelectedDelivery(null);
                    }}
                  >
                    <Truck className="w-4 h-4 mr-2" />
                    Confirm & Ship
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowDetailsModal(false);
                      setSelectedDelivery(null);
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

export default Deliveries;
