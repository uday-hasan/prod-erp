import BrandTable from "@/components/inventory/brand/BrandTable";
import React from "react";

const page = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Brand Management
        </h1>
        <p className="text-sm text-gray-600">
          Organize and manage your brand efficiently.
        </p>
      </div>
      <BrandTable />
    </div>
  );
};

export default page;
