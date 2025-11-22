const StockLedger = require('../models/StockLedger');

exports.logStockMovement = async (data) => {
  try {
    const {
      product,
      warehouse,
      movementType,
      referenceNumber,
      referenceType,
      referenceId,
      quantityBefore,
      quantityChanged,
      quantityAfter,
      reason,
      performedBy
    } = data;

    const ledgerEntry = await StockLedger.create({
      product,
      warehouse,
      movementType,
      referenceNumber,
      referenceType,
      referenceId,
      quantityBefore,
      quantityChanged,
      quantityAfter,
      reason,
      performedBy
    });

    return ledgerEntry;
  } catch (error) {
    console.error('Error logging stock movement:', error);
    throw error;
  }
};
