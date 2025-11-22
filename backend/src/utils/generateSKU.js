exports.generateSKU = (productName, categoryName) => {
  const categoryCode = categoryName ? categoryName.substring(0, 3).toUpperCase() : 'GEN';
  const nameCode = productName.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, '');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  
  return `${categoryCode}-${nameCode}-${random}`;
};
