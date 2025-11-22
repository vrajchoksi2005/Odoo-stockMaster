exports.calculateStockByLocation = (product) => {
  if (!product.stockByLocation || product.stockByLocation.length === 0) {
    return 0;
  }
  return product.stockByLocation.reduce((sum, loc) => sum + (loc.quantity || 0), 0);
};

exports.isLowStock = (product) => {
  return product.currentStock <= product.reorderLevel;
};

exports.isOutOfStock = (product) => {
  return product.currentStock === 0;
};

exports.getStockStatus = (currentStock, reorderLevel) => {
  if (currentStock === 0) return 'out-of-stock';
  if (currentStock <= reorderLevel) return 'low-stock';
  return 'in-stock';
};
