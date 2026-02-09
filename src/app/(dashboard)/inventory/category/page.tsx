import React from "react";
import CategoryManager from "@/components/inventory/category/CategoryManager";

const Category = () => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Category Manager
        </h1>
        <p className="text-sm text-gray-600">
          Monitor and manage your categories.
        </p>
      </div>
      <CategoryManager />
    </div>
  );
};

export default Category;
