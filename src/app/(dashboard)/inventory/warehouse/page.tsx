import React from "react";
import WarehouseTable from "@/components/inventory/warehouse/WarehouseTable";
const Warehouse = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Warehouse Management
        </h1>
        <p className="text-sm text-gray-600">
          Organize and manage your warehouse locations and storage efficiently.
        </p>
      </div>
      <WarehouseTable />
    </div>
  );
};

export default Warehouse;
