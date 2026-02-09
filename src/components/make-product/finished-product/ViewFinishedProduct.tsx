"use client";
import { PRODUCT_MANUFACTURE_API } from "@/api/api";
import { ProductManufacture } from "@/hooks/make-products/useProductManufacture";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Package,
  Calendar,
  DollarSign,
  Hash,
  User,
  Truck,
  FileText,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";

const ViewFinishedProduct = ({ id }: { id: number }) => {
  const { checkAccess } = useCheckPermission();
  const viewFinishedProduct = checkAccess("product-manufacture.view");
  const { token } = useSelector((state: RootState) => state.user);
  const [product, setProduct] = useState<ProductManufacture | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      if (!token || !id || !viewFinishedProduct) return;
      try {
        setLoading(true);
        const res = await fetch(`${PRODUCT_MANUFACTURE_API}/${id}`, {
          headers: {
            "content-type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (json.success) {
          setProduct(json.data);
        } else {
          setError(json.message ?? "Something went wrong");
        }
      } catch (error) {
        setError("Something went wrong");
      } finally {
        setLoading(false);
      }
    })();
  }, [token, id]);

  if (!viewFinishedProduct) {
    return <Unauthorized requiredPermission="product-manufacture.view" />;
  }

  if (!token || !id) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full border-l-4 border-orange-500">
          <div className="flex items-center">
            <AlertCircle className="h-6 w-6 text-orange-500 mr-3" />
            <p className="text-gray-700">Access denied or invalid product ID</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 flex flex-col items-center">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin mb-4" />
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full border-l-4 border-red-500">
          <div className="flex items-center">
            <AlertCircle className="h-6 w-6 text-red-500 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Error</h3>
              <p className="text-gray-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (product === null) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full border-l-4 border-orange-500">
          <div className="flex items-center">
            <Package className="h-6 w-6 text-orange-500 mr-3" />
            <p className="text-gray-700">No product found</p>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-orange-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg mb-6 p-6 border-l-4 border-orange-500">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center mb-4 sm:mb-0">
              <Package className="h-8 w-8 text-orange-500 mr-3" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {product.product.name}
                </h1>
                <p className="text-orange-600 font-medium">
                  Batch #{product.batch_no}
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium ${product.status === "completed"
                    ? "bg-green-100 text-green-800"
                    : product.status === "pending"
                      ? "bg-orange-100 text-orange-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
              >
                {product.status.charAt(0).toUpperCase() +
                  product.status.slice(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Main Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-orange-400">
            <div className="flex items-center">
              <Hash className="h-8 w-8 text-orange-500 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Quantity Produced</p>
                <p className="text-2xl font-bold text-gray-900">
                  {product.produce_quantity.toLocaleString()}
                </p>
                <p className="text-sm text-orange-600">
                  {product.measurementUnit.name}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-orange-400">
            <div className="flex items-center">
              <div>
                <p className="text-sm text-gray-600">Production Cost</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(product.production_cost)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-orange-400">
            <div className="flex items-center">
              <div>
                <p className="text-sm text-gray-600">Avg Unit Price</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(product.average_unit_price)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-orange-400">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-orange-500 mr-3" />
              <div>
                <p className="text-sm text-gray-600">Produced On</p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatDate(product.produced_at)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Manufacturing Details */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <Package className="h-6 w-6 text-orange-500 mr-2" />
              Raw Materials Used
            </h2>
            <div className="space-y-4">
              {product.manufacture_detail.map((detail) => (
                <div
                  key={detail.id}
                  className="border border-orange-200 rounded-lg p-4 bg-orange-50"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="mb-2 sm:mb-0">
                      <h3 className="font-semibold text-gray-900">
                        {detail.raw_material.name}
                      </h3>
                      <p className="text-sm text-orange-600 capitalize">
                        Type: {detail.raw_material.type}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        Qty:{" "}
                        {parseFloat(detail.consumed_quantity).toLocaleString()}
                      </p>
                      <p className="text-sm text-orange-600">
                        Unit Price:{" "}
                        {formatCurrency(detail.material_stock.unit_price)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-6">
            {/* Supplier Information */}
            {/* <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Truck className="h-6 w-6 text-orange-500 mr-2" />
                Supplier Information
              </h2>
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                <p className="font-semibold text-gray-900">
                  {product.supplier.name}
                </p>
                <p className="text-sm text-orange-600">
                  Supplier ID: {product.supplier.id}
                </p>
              </div>
            </div> */}

            {/* Creator Information */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <User className="h-6 w-6 text-orange-500 mr-2" />
                Created By
              </h2>
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                <p className="font-semibold text-gray-900">
                  {product.created_by.name}
                </p>
                <p className="text-sm text-orange-600">
                  Created: {formatDate(product.created_at)}
                </p>
                <p className="text-sm text-orange-600">
                  Updated: {formatDate(product.updated_at)}
                </p>
              </div>
            </div>

            {/* Notes */}
            {product.extra_note && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <FileText className="h-6 w-6 text-orange-500 mr-2" />
                  Additional Notes
                </h2>
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <p className="text-gray-700">{product.extra_note}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewFinishedProduct;
