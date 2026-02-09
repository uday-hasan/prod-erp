import React from "react";
import Meta from "@/components/settings/meta/Meta";

const InventoryStock = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Meta</h1>
        <p className="text-sm text-gray-600">
          Manage your meta keys and values.
        </p>
      </div>
      <Meta />
    </div>
  );
};

export default InventoryStock;
