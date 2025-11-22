import React, { useState, useEffect } from 'react';
import { FileText, Minus, Plus } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import { useToast } from '../../context/ToastContext';
import { adjustmentsAPI, productsAPI, warehousesAPI } from '../../services/api';

const Adjustments = () => {
  const [currentStock, setCurrentStock] = useState(0);
  const [physicalCount, setPhysicalCount] = useState('');
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState('');
  const [reason, setReason] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    fetchProducts();
    fetchWarehouses();
  }, []);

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

  const handleProductChange = (productId) => {
    setSelectedProduct(productId);
    setPhysicalCount('');
    setCurrentStock(0);
    
    if (productId && selectedWarehouse) {
      updateCurrentStock(productId, selectedWarehouse);
    }
  };

  const handleWarehouseChange = (warehouseId) => {
    setSelectedWarehouse(warehouseId);
    setPhysicalCount('');
    setCurrentStock(0);
    
    if (selectedProduct && warehouseId) {
      updateCurrentStock(selectedProduct, warehouseId);
    }
  };

  const updateCurrentStock = (productId, warehouseId) => {
    const product = products.find(p => p._id === productId);
    if (product) {
      if (product.warehouseStocks && product.warehouseStocks.length > 0) {
        const warehouseStock = product.warehouseStocks.find(ws => {
          const wsWarehouseId = ws.warehouse?._id || ws.warehouse;
          return wsWarehouseId?.toString() === warehouseId;
        });
        setCurrentStock(warehouseStock?.quantity || 0);
      } else {
        // Product has no warehouse stocks yet, start with 0
        setCurrentStock(0);
      }
    } else {
      setCurrentStock(0);
    }
  };

  const handleSubmitAdjustment = async () => {
    if (!selectedProduct || !selectedWarehouse || !physicalCount || !reason) {
      showToast('Please fill all required fields', 'error');
      return;
    }
    
    const physicalQty = parseInt(physicalCount);
    if (isNaN(physicalQty) || physicalQty < 0) {
      showToast('Please enter a valid physical count', 'error');
      return;
    }
    
    try {
      const adjustmentData = {
        product: selectedProduct,
        warehouse: selectedWarehouse,
        recordedQuantity: currentStock,
        countedQuantity: physicalQty,
        reason: reason,
        notes: `Physical count adjustment. Difference: ${difference >= 0 ? '+' : ''}${difference}`
      };
      
      const response = await adjustmentsAPI.create(adjustmentData);
      showToast(response.message || 'Adjustment created successfully', 'success');
      
      // Reset form
      setPhysicalCount('');
      setReason('');
      setSelectedProduct('');
      setSelectedWarehouse('');
      setCurrentStock(0);
      
      // Refresh products to get updated stock
      fetchProducts();
    } catch (error) {
      console.error('Adjustment error:', error);
      if (error.errors && Array.isArray(error.errors)) {
        const errorMessages = error.errors.map(e => `${e.field}: ${e.message}`).join(', ');
        showToast(`Validation failed: ${errorMessages}`, 'error');
      } else {
        showToast(error.message || 'Failed to create adjustment', 'error');
      }
    }
  };
  
  const difference = physicalCount ? physicalCount - currentStock : 0;
  
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FileText className="w-8 h-8 mr-3 text-blue-600" />
            Inventory Adjustment
          </h1>
          <p className="text-gray-600 mt-1">Adjust stock levels based on physical count</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Product & Location</h2>
            <div className="space-y-4">
              <Dropdown
                label="Product"
                value={selectedProduct}
                onChange={(e) => handleProductChange(e.target.value)}
                options={products.map(p => ({ value: p._id, label: `${p.name} (${p.sku})` }))}
                placeholder="Select product"
              />
              <Dropdown
                label="Warehouse"
                value={selectedWarehouse}
                onChange={(e) => handleWarehouseChange(e.target.value)}
                options={warehouses.map(w => ({ value: w._id, label: w.name }))}
                placeholder="Select warehouse"
              />
            </div>
          </Card>
          
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Physical Count</h2>
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Current Stock in System</p>
                <p className="text-3xl font-bold text-gray-900">{currentStock} pcs</p>
              </div>
              
              <Input
                label="Physical Count"
                type="number"
                value={physicalCount}
                onChange={(e) => setPhysicalCount(e.target.value)}
                placeholder="Enter counted quantity"
              />
              
              {physicalCount && (
                <div className={`p-4 rounded-lg ${difference >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                  <p className="text-sm text-gray-600 mb-1">Difference</p>
                  <p className={`text-2xl font-bold flex items-center ${
                    difference >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {difference >= 0 ? <Plus className="w-6 h-6 mr-1" /> : <Minus className="w-6 h-6 mr-1" />}
                    {Math.abs(difference)} pcs
                  </p>
                </div>
              )}
              
              <Dropdown
                label="Reason for Adjustment"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                options={[
                  { value: 'damaged', label: 'Damaged' },
                  { value: 'expired', label: 'Expired' },
                  { value: 'theft', label: 'Theft/Loss' },
                  { value: 'found', label: 'Found/Surplus' },
                  { value: 'other', label: 'Other' },
                ]}
                placeholder="Select reason"
              />
              
              <Button 
                variant="primary" 
                className="w-full" 
                onClick={handleSubmitAdjustment}
                disabled={!physicalCount || !selectedProduct || !selectedWarehouse || !reason}
              >
                Confirm Adjustment
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Adjustments;
