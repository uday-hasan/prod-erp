import React from "react";
import SuppliersManager from "@/components/inventory/suppliers/SuppliersManager";

const Suppliers = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Supplier Management
        </h1>
        <p className="text-sm text-gray-600">
          Organize and manage your supplier locations and storage efficiently.
        </p>
      </div>
      <SuppliersManager supplier_type="material" />
    </div>
  );
};

export default Suppliers;
