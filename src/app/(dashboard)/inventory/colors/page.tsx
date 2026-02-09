import React from "react";
import ColorsManager from "@/components/inventory/colors/ColorsManager";

const Colors = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Color Management
        </h1>
        <p className="text-sm text-gray-600">
          Organize and manage your colors efficiently.
        </p>
      </div>
      <ColorsManager />
    </div>
  );
};

export default Colors;
