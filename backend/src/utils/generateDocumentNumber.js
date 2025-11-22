exports.generateDocumentNumber = (prefix) => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = String(Math.floor(1000 + Math.random() * 9000));
  
  return `${prefix}-${year}${month}${day}-${random}`;
};

// Generate specific document numbers
exports.generateReceiptNumber = () => {
  return this.generateDocumentNumber('RCP');
};

exports.generateDeliveryNumber = () => {
  return this.generateDocumentNumber('DEL');
};

exports.generateTransferNumber = () => {
  return this.generateDocumentNumber('TRF');
};

exports.generateAdjustmentNumber = () => {
  return this.generateDocumentNumber('ADJ');
};
