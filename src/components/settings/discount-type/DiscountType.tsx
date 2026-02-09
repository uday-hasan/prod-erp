"use client";
import React, { useState, useEffect } from "react";
import {
  Edit,
  Percent,
  DollarSign,
  Package,
  ShoppingCart,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import useDiscountType, {
  Discount,
  DiscountType,
} from "@/hooks/useDiscountType";
import EditDiscountType from "./EditDiscountType";

const DiscountTypesGrid: React.FC = () => {
  const { discounts, loading, setDiscounts, error } = useDiscountType();

  const getDiscountIcon = (type: DiscountType) => {
    switch (type) {
      case DiscountType.ORDER_PERCENT:
      case DiscountType.ORDER_FLAT:
        return <ShoppingCart className="w-6 h-6 text-orange-600" />;
      case DiscountType.PRODUCT_PERCENT:
      case DiscountType.PRODUCT_FLAT:
        return <Package className="w-6 h-6 text-orange-600" />;
      default:
        return <Percent className="w-6 h-6 text-orange-600" />;
    }
  };

  const getDiscountSymbol = (type: DiscountType) => {
    return type.includes("percent") ? (
      <Percent className="w-4 h-4 text-orange-500" />
    ) : (
      <DollarSign className="w-4 h-4 text-orange-500" />
    );
  };

  const getTypeLabel = (type: DiscountType) => {
    switch (type) {
      case DiscountType.ORDER_PERCENT:
        return "Order Percentage";
      case DiscountType.ORDER_FLAT:
        return "Order Fixed";
      case DiscountType.PRODUCT_PERCENT:
        return "Product Percentage";
      case DiscountType.PRODUCT_FLAT:
        return "Product Fixed";
      default:
        return type;
    }
  };

  const handleEdit = (discount: Discount) => {
    console.log("Edit discount:", discount);
    // Implement your edit functionality here
    alert(`Edit discount: ${discount.title}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
              <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-orange-900 mb-2">
              Loading Discount Types
            </h3>
            <p className="text-orange-700">
              Please wait while we fetch your discount types...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-orange-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Error Loading Data
            </h3>
            <p className="text-red-600 font-medium mb-4">{error}</p>
            <button
              onClick={() => setDiscounts([])}
              className="inline-flex items-center px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors font-medium"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // No Data State
  if (discounts.length === 0) {
    return (
      <div className="min-h-screen bg-orange-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
              <Package className="w-8 h-8 text-orange-500" />
            </div>
            <h3 className="text-lg font-semibold text-orange-900 mb-2">
              No Discount Types Found
            </h3>
            <p className="text-orange-700 mb-4">
              There are currently no discount types available in the system.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Main Content
  return (
    <div className="min-h-screen bg-orange-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-orange-900 mb-2">
            Discount Types
          </h1>
          <p className="text-orange-700">Manage your discount configurations</p>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {discounts.map((discount) => (
            <div
              key={discount.id}
              className="bg-white rounded-lg shadow-md border border-orange-200 overflow-hidden hover:shadow-lg transition-shadow duration-200"
            >
              {/* Card Header */}
              <div className="bg-orange-100 p-4 border-b border-orange-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getDiscountIcon(discount.type)}
                    <div className="flex items-center space-x-1">
                      {getDiscountSymbol(discount.type)}
                      <span className="text-lg font-semibold text-orange-900">
                        {discount.discount_amount}
                        {discount.type.includes("percent") ? "%" : ""}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                  {discount.title}
                </h3>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Type:</span>
                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                      {getTypeLabel(discount.type)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Created:</span>
                    <span className="text-gray-900">
                      {formatDate(discount.created_at)}
                    </span>
                  </div>
                </div>

                {/* Edit Button */}
                <EditDiscountType
                  discount={discount}
                  setDiscounts={setDiscounts}
                />
                {/* <button
                  onClick={() => handleEdit(discount)}
                  className="w-full flex items-center justify-center space-x-2 bg-orange-500 text-white py-2 px-4 rounded-md hover:bg-orange-600 transition-colors font-medium"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button> */}
              </div>
            </div>
          ))}
        </div>

        {/* Refresh Button */}
      </div>
    </div>
  );
};

export default DiscountTypesGrid;
