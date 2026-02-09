import React from "react";
import InventoryStockTable from "@/components/stock/InventoryStockTable";

const InventoryStock = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Inventory Stock
        </h1>
        <p className="text-sm text-gray-600">
          Monitor and manage your inventory stock levels and availability.
        </p>
      </div>
      <InventoryStockTable />
    </div>
  );
};

export default InventoryStock;
