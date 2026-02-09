// StockSelectionModal.tsx
import { X, Package, AlertCircle, Check } from "lucide-react";
import React, { useState } from "react";
import { Product } from "@/hooks/inventory/useProducts";
import { IStock } from "@/hooks/inventory/useStokes";
import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
import { toUIDate } from "@/lib/utils";

interface StockSelectionModalProps {
  product: Product;
  onClose: () => void;
  onAddToInvoice: (product: Product, stock: IStock, quantity: number) => void;
  invoiceItems: InvoiceItem[];
}

const StockSelectionModal: React.FC<StockSelectionModalProps> = ({
  product,
  onClose,
  onAddToInvoice,
  invoiceItems,
}) => {
  const [selectedStock, setSelectedStock] = useState<IStock | null>(null);
  const [quantity, setQuantity] = useState("");

  const handleStockChange = (stockId: number) => {
    const stock = product.stocks.find((s) => s.id === stockId);
    if (stock) {
      setSelectedStock(stock);
      setQuantity(Math.min(1, stock.available_quantity).toString());
    }
  };

  const handleQuantityChange = (value: number) => {
    if (!selectedStock) return;
    // const newQty = Math.max(
    //   1,
    //   Math.min(value, selectedStock.available_quantity)
    // );
    setQuantity(value.toString());
  };

  const handleAdd = () => {
    if (selectedStock && quantity && Number(quantity) > 0) {
      onAddToInvoice(product, selectedStock, Number(quantity));
      onClose();
    }
  };
  const addedStock = invoiceItems.map((item) => item.stock_id);
  const availableStocks =
    product.stocks?.filter(
      (s) =>
        s.status === "available" &&
        s.available_quantity > 0 &&
        !addedStock.includes(s.id)
    ) || [];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Package className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Select Stock
              </h3>
              <p className="text-sm text-orange-100">{product.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[calc(90vh-200px)] overflow-y-auto">
          {/* Product Info */}
          <div className="flex gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-white border border-gray-200 flex-shrink-0">
              {product.image ? (
                <img
                  src={
                    typeof product.image === "string"
                      ? product.image
                      : URL.createObjectURL(product.image)
                  }
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-8 w-8 text-gray-300" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-gray-900 truncate">
                {product.name}
              </h4>
              <p className="text-sm text-gray-600">SKU: {product.sku}</p>
              <p className="text-lg font-bold text-orange-600 mt-1">
                ৳{parseFloat(product.selling_price).toFixed(2)}
              </p>
            </div>
          </div>

          {availableStocks.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 font-medium">No stock available</p>
            </div>
          ) : (
            <>
              {/* Stock Selection */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Select Stock *
                </label>
                <select
                  value={selectedStock?.id || ""}
                  onChange={(e) => handleStockChange(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                >
                  <option value="">-- Choose a stock --</option>
                  {availableStocks.map((stock) => (
                    <option key={stock.id} value={stock.id}>
                      {stock.batch_no} - Available:{" "}
                      {stock.available_quantity} units
                      {stock.expired_date
                        ? ` - Exp: ${toUIDate(stock.expired_date)}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stock Details */}
              {selectedStock && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                  <h5 className="font-bold text-blue-900 text-sm">
                    Stock Details
                  </h5>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {/* <div>
                      <span className="text-blue-700">Batch ID:</span>
                      <p className="font-semibold text-blue-900">
                        #{selectedStock.id}
                      </p>
                    </div> */}
                    <div>
                      <span className="text-blue-700">Available:</span>
                      <p className="font-semibold text-blue-900">
                        {selectedStock.available_quantity} units
                      </p>
                    </div>
                    {/* <div>
                      <span className="text-blue-700">Unit Price:</span>
                      <p className="font-semibold text-blue-900">
                        ৳
                        {parseFloat(
                          selectedStock.unit_price.toString()
                        ).toFixed(2)}
                      </p>
                    </div> */}
                    <div>
                      <span className="text-blue-700">Import Date:</span>
                      <p className="font-semibold text-blue-900">
                        {new Date(
                          selectedStock.imported_date
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Quantity Input */}
              {selectedStock && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Quantity (Max: {selectedStock.available_quantity}) *
                  </label>
                  <input
                    max={selectedStock.available_quantity}
                    value={quantity}
                    onChange={(e) => {
                      if (isNaN(Number(e.target.value))) return;
                      if (Number(e.target.value) > selectedStock.available_quantity) {
                        setQuantity(selectedStock.available_quantity.toString());
                        return;
                      }
                      setQuantity(e.target.value);
                    }
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    Remaining after this order:{" "}
                    {selectedStock.available_quantity - Number(quantity)} units
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {availableStocks.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={!selectedStock || Number(quantity) < 1}
              className="flex-1 px-4 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              <Check className="h-5 w-5" />
              Add to Invoice
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockSelectionModal;
