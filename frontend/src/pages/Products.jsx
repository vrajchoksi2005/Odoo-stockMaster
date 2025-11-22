import React, { useState, useEffect } from 'react';
import { Plus, Search, Grid, List, Edit, Eye, Trash2, Upload } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Dropdown from '../components/common/Dropdown';
import Skeleton from '../components/common/Skeleton';
import Pagination from '../components/common/Pagination';
import { useToast } from '../context/ToastContext';
import { productsAPI, categoriesAPI } from '../services/api';

const Products = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProductDetails, setSelectedProductDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const itemsPerPage = 12;
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    unit: '',
    unitPrice: '',
    minStockLevel: '',
    description: '',
  });
  const { showToast } = useToast();
  
  const unitOptions = [
    { value: 'pcs', label: 'Pieces' },
    { value: 'kg', label: 'Kilograms' },
    { value: 'ltr', label: 'Liters' },
    { value: 'box', label: 'Boxes' },
    { value: 'm', label: 'Meters' },
  ];

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getAll({ 
        page: currentPage, 
        limit: itemsPerPage,
        search: searchQuery 
      });
      setProducts(response.data.products || []);
      setTotalPages(response.data.pagination?.pages || 1);
      setTotalProducts(response.data.pagination?.total || 0);
    } catch (error) {
      showToast(error.message || 'Failed to fetch products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      setCurrentPage(1);
      fetchProducts();
    }, 500);
    return () => clearTimeout(delaySearch);
  }, [searchQuery]);

  useEffect(() => {
    fetchProducts();
  }, [currentPage]);

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      console.log('Categories response:', response);
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      showToast('Failed to load categories. Please refresh.', 'error');
    }
  };

  const categoryOptions = categories.map(cat => ({
    value: cat._id,
    label: cat.name,
  }));
  
  const getStockBadge = (product) => {
    const totalStock = product.totalStock || 0;
    const minStock = product.minStockLevel || 0;
    if (totalStock === 0) {
      return <Badge variant="danger">Out of Stock</Badge>;
    }
    if (totalStock <= minStock) {
      return <Badge variant="warning">Low Stock</Badge>;
    }
    return <Badge variant="success">In Stock</Badge>;
  };
  
  const getStockIndicator = (product) => {
    const stock = product.totalStock || 0;
    const minStock = product.minStockLevel || 0;
    if (stock === 0) return 'bg-red-500';
    if (stock <= minStock) return 'bg-amber-500';
    return 'bg-green-500';
  };
  
  const handleAddProduct = () => {
    setModalMode('add');
    setSelectedProduct(null);
    setSelectedImage(null);
    setFormData({
      name: '',
      sku: '',
      category: '',
      unit: '',
      unitPrice: '',
      minStockLevel: '',
      description: '',
    });
    setShowModal(true);
  };
  
  const handleEditProduct = (product) => {
    setModalMode('edit');
    setSelectedProduct(product);
    setSelectedImage(null);
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category?._id || '',
      unit: product.unit,
      unitPrice: product.unitPrice || '',
      minStockLevel: product.minStockLevel || '',
      description: product.description || '',
    });
    setShowModal(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }
    try {
      const response = await productsAPI.delete(productId);
      showToast(response.message || 'Product deleted successfully', 'success');
      fetchProducts();
    } catch (error) {
      showToast(error.message || 'Failed to delete product', 'error');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image size must be less than 5MB', 'error');
        return;
      }
      setSelectedImage(file);
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('sku', formData.sku);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('unit', formData.unit);
      formDataToSend.append('unitPrice', parseFloat(formData.unitPrice) || 0);
      formDataToSend.append('minStockLevel', parseInt(formData.minStockLevel) || 10);
      if (formData.description) {
        formDataToSend.append('description', formData.description);
      }
      if (selectedImage) {
        formDataToSend.append('image', selectedImage);
      }

      console.log('Submitting product data:', {
        name: formData.name,
        sku: formData.sku,
        category: formData.category,
        unit: formData.unit,
        unitPrice: parseFloat(formData.unitPrice) || 0,
        minStockLevel: parseInt(formData.minStockLevel) || 10,
        description: formData.description,
        hasImage: !!selectedImage
      });

      let response;
      if (modalMode === 'edit' && selectedProduct) {
        response = await productsAPI.update(selectedProduct._id, formDataToSend);
      } else {
        response = await productsAPI.create(formDataToSend);
      }

      showToast(response.message || `Product ${modalMode === 'add' ? 'added' : 'updated'} successfully`, 'success');
      setShowModal(false);
      fetchProducts();
    } catch (error) {
      console.error('Product submission error:', error);
      console.error('Full error object:', JSON.stringify(error, null, 2));
      if (error.errors && Array.isArray(error.errors)) {
        console.error('Validation errors:', JSON.stringify(error.errors, null, 2));
        const errorMessages = error.errors.map(e => `${e.field}: ${e.message}`).join(', ');
        showToast(`Validation failed: ${errorMessages}`, 'error');
      } else {
        showToast(error.message || `Failed to ${modalMode} product`, 'error');
      }
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Products</h1>
            <p className="text-gray-600 mt-1">Manage your product inventory</p>
          </div>
          <Button variant="primary" icon={Plus} onClick={handleAddProduct}>
            Add Product
          </Button>
        </div>
        
        {/* Search and View Toggle */}
        <Card>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by name, SKU, or category..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
              />
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all duration-300 ${
                  viewMode === 'grid'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all duration-300 ${
                  viewMode === 'list'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </Card>
        
        {/* Products Grid/List */}
        {loading ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : ''}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <Skeleton height="160px" />
                <Skeleton height="20px" className="mt-4" />
                <Skeleton height="16px" className="mt-2" />
              </Card>
            ))}
          </div>
        ) : products.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📦</div>
              <p className="text-gray-500">
                {searchQuery ? 'No products found matching your search' : 'No products yet. Add your first product.'}
              </p>
            </div>
          </Card>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product._id} hover>
                <div className="space-y-4">
                  {/* Product Image */}
                  <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                    {product.image ? (
                      <img 
                        src={`${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}/${product.image}`} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-gray-400">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <span className="text-2xl">📦</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Product Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{product.name}</h3>
                    <p className="text-sm text-gray-500">SKU: {product.sku}</p>
                    <Badge variant="primary" size="sm" className="mt-2">
                      {product.category?.name || 'Uncategorized'}
                    </Badge>
                  </div>
                  
                  {/* Stock Level */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Stock Level</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {product.totalStock || 0} {product.unit}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getStockIndicator(product)}`}
                        style={{
                          width: `${Math.min(((product.totalStock || 0) / ((product.minStockLevel || 10) * 2)) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <div className="mt-2">{getStockBadge(product)}</div>
                  </div>
                  
                  {/* Unit Price & Min Stock */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500">Unit Price</p>
                      <p className="text-sm font-semibold text-gray-900">₹{(product.unitPrice || 0).toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Min Stock</p>
                      <p className="text-sm font-semibold text-gray-900">{product.minStockLevel || 0} {product.unit}</p>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center space-x-2 pt-2 border-t border-gray-200">
                    <button 
                      onClick={() => handleViewProduct(product)}
                      className="flex-1 flex items-center justify-center px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </button>
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="flex-1 flex items-center justify-center px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(product._id)}
                      className="flex items-center justify-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card padding={false}>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      SKU
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Unit Price
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {products.map((product, index) => (
                    <tr
                      key={product._id}
                      className={`transition-colors duration-200 ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      } hover:bg-blue-50`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3 overflow-hidden">
                            {product.image ? (
                              <img 
                                src={`${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}/${product.image}`} 
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              '📦'
                            )}
                          </div>
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {product.sku}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="primary" size="sm">
                          {product.category?.name || 'Uncategorized'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        ₹{(product.unitPrice || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {product.totalStock || 0} {product.unit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{getStockBadge(product)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleViewProduct(product)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteProduct(product._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Pagination */}
        {!loading && products.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalItems={totalProducts}
            itemsPerPage={itemsPerPage}
          />
        )}
      </div>
      
      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalMode === 'add' ? 'Add New Product' : 'Edit Product'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Product Name"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          
          <Input
            label="SKU/Code"
            name="sku"
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            required
            disabled={modalMode === 'edit'}
          />
          
          <Dropdown
            label="Category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            options={categoryOptions}
            required
          />
          
          <Dropdown
            label="Unit of Measure"
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            options={unitOptions}
            required
          />
          
          <Input
            label="Unit Price"
            type="number"
            name="unitPrice"
            value={formData.unitPrice}
            onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
            placeholder="0.00"
            step="0.01"
            min="0"
            required
          />
          
          <Input
            label="Minimum Stock Level"
            type="number"
            name="minStockLevel"
            value={formData.minStockLevel}
            onChange={(e) => setFormData({ ...formData, minStockLevel: e.target.value })}
            placeholder="10"
            min="0"
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Product description..."
            />
          </div>
          
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="product-image"
              />
              <label htmlFor="product-image" className="cursor-pointer">
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  <span className="text-primary font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                {selectedImage && (
                  <p className="text-sm text-green-600 mt-2 font-medium">{selectedImage.name}</p>
                )}
              </label>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 pt-4">
            <Button type="submit" variant="primary" className="flex-1">
              {modalMode === 'add' ? 'Add Product' : 'Save Changes'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Product Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Product Details"
        size="lg"
      >
        {selectedProductDetails && (
          <div className="space-y-6">
            {/* Product Image & Basic Info */}
            <div className="flex items-start space-x-6">
              <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                {selectedProductDetails.image ? (
                  <img 
                    src={`${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}/${selectedProductDetails.image}`} 
                    alt={selectedProductDetails.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-gray-400 text-4xl">📦</div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedProductDetails.name}</h3>
                <div className="flex items-center space-x-3 mb-3">
                  <Badge variant="primary">{selectedProductDetails.category?.name || 'Uncategorized'}</Badge>
                  {getStockBadge(selectedProductDetails)}
                </div>
                <p className="text-sm text-gray-600">SKU: <span className="font-semibold text-gray-900">{selectedProductDetails.sku}</span></p>
                {selectedProductDetails.description && (
                  <p className="text-sm text-gray-600 mt-2">{selectedProductDetails.description}</p>
                )}
              </div>
            </div>

            {/* Price & Stock Information */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <div>
                <p className="text-sm text-gray-500 mb-1">Unit Price</p>
                <p className="text-xl font-bold text-gray-900">₹{(selectedProductDetails.unitPrice || 0).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Stock</p>
                <p className="text-xl font-bold text-gray-900">{selectedProductDetails.totalStock || 0} {selectedProductDetails.unit}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Min Stock Level</p>
                <p className="text-xl font-bold text-gray-900">{selectedProductDetails.minStockLevel || 0} {selectedProductDetails.unit}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Max Stock Level</p>
                <p className="text-xl font-bold text-gray-900">{selectedProductDetails.maxStockLevel || 0} {selectedProductDetails.unit}</p>
              </div>
            </div>

            {/* Stock Value */}
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-blue-700 mb-1">Total Stock Value</p>
              <p className="text-2xl font-bold text-blue-900">
                ₹{((selectedProductDetails.totalStock || 0) * (selectedProductDetails.unitPrice || 0)).toFixed(2)}
              </p>
            </div>

            {/* Warehouse-wise Stock Distribution */}
            {selectedProductDetails.warehouseStocks && selectedProductDetails.warehouseStocks.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Warehouse Stock Distribution</h4>
                <div className="space-y-2">
                  {selectedProductDetails.warehouseStocks.map((ws) => (
                    <div key={ws._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{ws.warehouse?.name || 'Unknown Warehouse'}</p>
                        <p className="text-xs text-gray-500">{ws.warehouse?.location || ''}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{ws.quantity || 0} {selectedProductDetails.unit}</p>
                        <p className="text-xs text-gray-500">
                          Value: ₹{((ws.quantity || 0) * (selectedProductDetails.unitPrice || 0)).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="pt-4 border-t border-gray-200 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Created At</p>
                <p className="font-medium text-gray-900">
                  {new Date(selectedProductDetails.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Last Updated</p>
                <p className="font-medium text-gray-900">
                  {new Date(selectedProductDetails.updatedAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
              <Button 
                variant="primary" 
                className="flex-1"
                onClick={() => {
                  setShowDetailsModal(false);
                  handleEditProduct(selectedProductDetails);
                }}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Product
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default Products;
