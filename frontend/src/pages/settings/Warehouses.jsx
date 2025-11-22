import React, { useState, useEffect } from 'react';
import { Warehouse, Plus, MapPin, Package } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Skeleton from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { warehousesAPI } from '../../services/api';

const Warehouses = () => {
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [warehouses, setWarehouses] = useState([]);
  const [modalMode, setModalMode] = useState('add');
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    address: '',
    city: '',
    location: '',
    capacity: '',
  });
  const { showToast } = useToast();

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      const response = await warehousesAPI.getAll();
      setWarehouses(response.data.warehouses || []);
    } catch (error) {
      showToast(error.message || 'Failed to fetch warehouses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddWarehouse = () => {
    setModalMode('add');
    setSelectedWarehouse(null);
    setFormData({
      name: '',
      code: '',
      address: '',
      city: '',
      location: '',
      capacity: '',
    });
    setShowModal(true);
  };

  const handleEditWarehouse = (warehouse) => {
    setModalMode('edit');
    setSelectedWarehouse(warehouse);
    setFormData({
      name: warehouse.name,
      code: warehouse.code,
      address: warehouse.address || '',
      city: warehouse.city || '',
      location: warehouse.location || '',
      capacity: warehouse.capacity,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let response;
      if (modalMode === 'edit' && selectedWarehouse) {
        response = await warehousesAPI.update(selectedWarehouse._id, formData);
      } else {
        response = await warehousesAPI.create(formData);
      }
      showToast(response.message || `Warehouse ${modalMode === 'add' ? 'created' : 'updated'} successfully`, 'success');
      setShowModal(false);
      fetchWarehouses();
    } catch (error) {
      showToast(error.message || `Failed to ${modalMode} warehouse`, 'error');
    }
  };

  const handleDeleteWarehouse = async (warehouseId) => {
    if (!window.confirm('Are you sure you want to delete this warehouse?')) {
      return;
    }
    try {
      const response = await warehousesAPI.delete(warehouseId);
      showToast(response.message || 'Warehouse deleted successfully', 'success');
      fetchWarehouses();
    } catch (error) {
      showToast(error.message || 'Failed to delete warehouse', 'error');
    }
  };

  const handleViewDetails = (warehouse) => {
    setSelectedWarehouse(warehouse);
    setShowDetailsModal(true);
  };
  
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <Warehouse className="w-8 h-8 mr-3 text-primary" />
              Warehouse Management
            </h1>
            <p className="text-gray-600 mt-1">Manage your warehouse locations</p>
          </div>
          <Button variant="primary" icon={Plus} onClick={handleAddWarehouse}>
            Add Warehouse
          </Button>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <Skeleton height="120px" />
              </Card>
            ))}
          </div>
        ) : warehouses.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <Warehouse className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No warehouses yet. Add your first warehouse.</p>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {warehouses.map((warehouse) => {
              const currentStock = warehouse.currentOccupancy || warehouse.currentStock || 0;
              const utilization = warehouse.capacity > 0 ? ((currentStock / warehouse.capacity) * 100).toFixed(1) : 0;
              return (
                <Card key={warehouse._id} hover onClick={() => handleViewDetails(warehouse)}>
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{warehouse.name}</h3>
                        <p className="text-xs text-gray-400 font-mono">{warehouse.code}</p>
                        <p className="text-sm text-gray-500 flex items-center mt-1">
                          <MapPin className="w-4 h-4 mr-1" />
                          {warehouse.city || warehouse.location || 'N/A'}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Warehouse className="w-6 h-6 text-primary" />
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Capacity</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {currentStock} / {warehouse.capacity} units
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all duration-300 ${
                            utilization > 90 ? 'bg-red-500' : utilization > 70 ? 'bg-yellow-500' : 'bg-primary'
                          }`}
                          style={{ width: `${Math.min(utilization, 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{utilization}% utilized</p>
                    </div>
                    
                    <div className="flex space-x-2 pt-4 border-t border-gray-200">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditWarehouse(warehouse);
                        }}
                      >
                        Edit
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteWarehouse(warehouse._id);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
        
        <Modal 
          isOpen={showModal} 
          onClose={() => setShowModal(false)} 
          title={modalMode === 'add' ? 'Add New Warehouse' : 'Edit Warehouse'}
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="Warehouse Name" 
                placeholder="e.g., Main Warehouse"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required 
              />
              <Input 
                label="Warehouse Code" 
                placeholder="e.g., WH-001"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                required
                disabled={modalMode === 'edit'}
              />
            </div>
            
            <Input 
              label="Address" 
              placeholder="Street address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required 
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="City" 
                placeholder="City name"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                required 
              />
              <Input 
                label="Total Capacity" 
                type="number" 
                placeholder="Maximum units"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                min="1"
                required 
              />
            </div>
            
            <Input 
              label="Location/Region (Optional)" 
              placeholder="e.g., North Zone"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
            
            <div className="flex space-x-3 pt-4 border-t">
              <Button type="submit" variant="primary" className="flex-1">
                {modalMode === 'add' ? 'Add Warehouse' : 'Save Changes'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Modal>

        {/* Warehouse Details Modal */}
        {selectedWarehouse && (
          <Modal
            isOpen={showDetailsModal}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedWarehouse(null);
            }}
            title="Warehouse Details"
            size="lg"
          >
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Warehouse Name</p>
                  <p className="text-base font-semibold text-gray-900 mt-1">{selectedWarehouse.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Warehouse Code</p>
                  <p className="text-base font-mono font-semibold text-gray-900 mt-1">{selectedWarehouse.code}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-medium text-gray-500">Address</p>
                  <p className="text-base text-gray-900 mt-1">{selectedWarehouse.address || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">City</p>
                  <p className="text-base text-gray-900 mt-1">{selectedWarehouse.city || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Location/Region</p>
                  <p className="text-base text-gray-900 mt-1">{selectedWarehouse.location || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <Badge variant={selectedWarehouse.status === 'active' ? 'success' : 'danger'} className="mt-1">
                    {selectedWarehouse.status || 'active'}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Manager</p>
                  <p className="text-base text-gray-900 mt-1">{selectedWarehouse.manager?.name || 'Not assigned'}</p>
                </div>
              </div>

              {/* Capacity Details */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Capacity Information</h3>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="text-sm font-medium text-blue-600">Total Capacity</p>
                    <p className="text-2xl font-bold text-blue-900 mt-1">{selectedWarehouse.capacity}</p>
                    <p className="text-xs text-blue-600 mt-1">units</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <p className="text-sm font-medium text-green-600">Current Stock</p>
                    <p className="text-2xl font-bold text-green-900 mt-1">
                      {selectedWarehouse.currentOccupancy || selectedWarehouse.currentStock || 0}
                    </p>
                    <p className="text-xs text-green-600 mt-1">units</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <p className="text-sm font-medium text-purple-600">Available Space</p>
                    <p className="text-2xl font-bold text-purple-900 mt-1">
                      {selectedWarehouse.capacity - (selectedWarehouse.currentOccupancy || selectedWarehouse.currentStock || 0)}
                    </p>
                    <p className="text-xs text-purple-600 mt-1">units</p>
                  </div>
                </div>

                {/* Utilization Bar */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Warehouse Utilization</span>
                    <span className="text-sm font-bold text-gray-900">
                      {selectedWarehouse.occupancyPercentage || 
                       (selectedWarehouse.capacity > 0 
                         ? ((selectedWarehouse.currentOccupancy || selectedWarehouse.currentStock || 0) / selectedWarehouse.capacity * 100).toFixed(1) 
                         : 0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full transition-all duration-300 ${
                        (selectedWarehouse.occupancyPercentage || 0) > 90 
                          ? 'bg-red-500' 
                          : (selectedWarehouse.occupancyPercentage || 0) > 70 
                          ? 'bg-yellow-500' 
                          : 'bg-green-500'
                      }`}
                      style={{ 
                        width: `${Math.min(
                          selectedWarehouse.occupancyPercentage || 
                          (selectedWarehouse.capacity > 0 
                            ? ((selectedWarehouse.currentOccupancy || selectedWarehouse.currentStock || 0) / selectedWarehouse.capacity * 100) 
                            : 0), 
                          100
                        )}%` 
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Product Info */}
              {selectedWarehouse.productCount !== undefined && (
                <div className="border-t pt-6">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Products Stored</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{selectedWarehouse.productCount || 0}</p>
                      </div>
                      <Package className="w-12 h-12 text-gray-400" />
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-3 pt-4 border-t">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => {
                    setShowDetailsModal(false);
                    handleEditWarehouse(selectedWarehouse);
                  }}
                >
                  Edit Warehouse
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedWarehouse(null);
                  }}
                >
                  Close
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </Layout>
  );
};

export default Warehouses;
