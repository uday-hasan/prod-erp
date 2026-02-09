"use client";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Layers, AlertCircle, Calendar, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import Swal from "sweetalert2";
import { STOCKS_API } from "@/api/api";
import { IStock } from "@/hooks/inventory/useStokes";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import { useSuppliers } from "@/hooks/inventory/useSuppliers";
import { useInfiniteSuppliers } from "@/hooks/useInfiniteSuppliers";
import CustomSelect from "../shared/custom/CustomSelect";
import { formatCurrency } from "@/lib/fotmatCurrency";
import CustomInput from "../shared/custom/CustomInput";

const ViewStock = ({ id }: { id: number }) => {
  const { checkAccess } = useCheckPermission();
  const editstock = checkAccess("stock.update");
  const listSupplier = checkAccess("supplier.list");
  const viewstock = checkAccess("stock.view");

  const [stock, setStock] = useState<IStock | null>(null);
  const [formData, setFormData] = useState<IStock | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { token } = useSelector((state: RootState) => state.user);
  const [supplier, setSupplier] = useState<{
    name: string;
    id: string;
    company_name: string;
  } | null>(null);
  const {
    suppliers,
    loadMore: loadMoreSupplier,
    hasMore: hasMoreSuppliers,
    loading: supplierLoading,
  } = useInfiniteSuppliers({
    hasPermission: listSupplier,
    supplier_type: "product",
  });

  useEffect(() => {
    if (!viewstock) {
      return;
    }
    (async () => {
      if (!id) {
        setStock(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${STOCKS_API}/${id}`, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();

        if (json.success) {
          setStock({
            ...json.data,
            product: json.data.product === null ? {} : json.data.product,
            supplier:
              json.data.supplier === null
                ? { id: json.data.supplier_id, name: "" }
                : json.data.supplier,
          });

          setFormData({
            ...json.data,
            product: json.data.product === null ? {} : json.data.product,
          });
        } else {
          setError(json.message || "Stock not found");
          setStock(null);
        }
      } catch (error) {
        console.error("Error fetching stock:", error);
        setError("Failed to fetch stock details");
        setStock(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  const handleEdit = () => {
    setIsEditing(true);
    setFormData({ ...stock! });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({ ...stock! });
  };

  const handleSave = async () => {
    if (!formData) return;

    try {
      setSaving(true);

      const res = await fetch(`${STOCKS_API}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          purchase_price: Number(formData.purchase_price),
        }),
      });

      const json = await res.json();

      if (json.success) {
        setStock(json.data);
        setFormData(json.data);
        setIsEditing(false);
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: json.message || "Stock updated successfully.",
        });
      } else {
        setError(json.message || "Failed to update stock");
      }
    } catch (error) {
      console.error("Error updating stock:", error);
      setError("Failed to update stock");
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-center justify-center space-x-3 mb-8">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-200 border-t-orange-500"></div>
              <span className="text-lg font-medium text-orange-600">
                Loading stock details...
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!viewstock) {
    return <Unauthorized requiredPermission="stock.view" />;
  }

  // Error/Not Found State
  if (error || !stock) {
    return (
      <div className="min-h-screen bg-orange-50 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="flex justify-center mb-6">
              <AlertCircle className="h-16 w-16 text-orange-400" />
            </div>
            <h2 className="text-2xl font-bold text-orange-600 mb-4">
              Stock Not Found
            </h2>
            <p className="text-orange-500 mb-6">
              {error ||
                "The stock record you're looking for doesn't exist or has been removed."}
            </p>
            <button
              onClick={() => window.history.back()}
              className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayData = isEditing ? formData! : stock;

  return (
    <div className="min-h-screen p-6">
      <div className="">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Header */}
          <div className="bg-orange-600 text-white p-6 flex justify-between">
            <div className="flex items-center space-x-3">
              <Layers className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">
                  Stock #{displayData.id}{" "}
                  {isEditing && (
                    <input
                      type="text"
                      value={formData?.id || ""}
                      disabled
                      className="ml-2 w-20 p-1 rounded text-black"
                    />
                  )}
                </h1>
                <p className="text-orange-100">
                  Product:{" "}
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData?.product?.name || ""}
                      onChange={(e) =>
                        setFormData((prev) =>
                          prev
                            ? {
                                ...prev,
                                product: {
                                  ...prev?.product,
                                  name: e.target.value,
                                },
                              }
                            : null
                        )
                      }
                      className="p-1 border border-orange-300 rounded focus:outline-none focus:ring-2 focus:ring-white text-black"
                    />
                  ) : (
                    displayData?.product?.name
                  )}
                </p>
              </div>
            </div>
            {editstock && (
              <div className="flex space-x-2">
                {isEditing ? (
                  <>
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="bg-white hover:bg-white/70 text-orange-600"
                    >
                      {saving ? "Saving..." : "Save"}
                    </Button>
                    <Button
                      onClick={handleCancel}
                      className="bg-transparent border-2 border-white text-white hover:bg-white hover:bg-opacity-20"
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button variant={"secondary"} onClick={handleEdit}>
                    Edit
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="p-6 space-y-8">
            {/* Supplier & Product Info */}
            <div>
              <h3 className="text-lg font-semibold text-orange-600 mb-3">
                Supplier & Product Info
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-orange-500">Supplier:</span>{" "}
                  {isEditing ? (
                    <div>
                      <CustomSelect
                        onChange={(e) => {
                          const getSupplier = suppliers.find(
                            (item) => String(item.id) === e
                          );
                          setSupplier({
                            name: getSupplier?.name || "",
                            id: String(getSupplier?.id || ""),
                            company_name: getSupplier?.company_name || "",
                          });
                        }}
                        options={suppliers.map((item) => ({
                          label: item.company_name + " - " + item.name,
                          value: String(item.id),
                        }))}
                        value={supplier?.id ? supplier.id : ""}
                        hasMore={hasMoreSuppliers}
                        onLoadMore={loadMoreSupplier}
                        loading={supplierLoading}
                      />
                    </div>
                  ) : (
                    // displayData?.supplier?.company_name +
                    // " - " +
                    displayData?.supplier?.name || "N/A"
                  )}
                </div>

                {/* <div>
                  <span className="text-orange-500">Brand:</span>{" "}
                  {isEditing
                    ? "N/A"
                    : displayData.brand
                    ? displayData.brand.name
                    : "N/A"}
                </div> */}

                <div>
                  <span className="text-orange-500">Batch No:</span>{" "}
                  {isEditing ? (
                    <CustomInput
                      value={formData?.batch_no || ""}
                      disabled
                      onChange={(e) =>
                        handleInputChange("batch_no", e.target.value)
                      }
                    />
                  ) : (
                    displayData.batch_no
                  )}
                </div>

                <div>
                  <span className="text-orange-500">Invoice No:</span>{" "}
                  {isEditing ? (
                    <CustomInput
                      value={formData?.invoice_no || ""}
                      disabled
                      onChange={(e) =>
                        handleInputChange("invoice_no", e.target.value)
                      }
                    />
                  ) : (
                    displayData.invoice_no
                  )}
                </div>
              </div>
            </div>

            {/* Quantity & Pricing */}
            <div>
              <h3 className="text-lg font-semibold text-orange-600 mb-3">
                Quantity & Pricing
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-orange-500 text-white p-4 rounded-lg">
                  Imported Qty:{" "}
                  {isEditing ? (
                    <CustomInput
                      disabled
                      type="number"
                      value={formData?.imported_quantity.toString() || "0"}
                      onChange={(e) =>
                        handleInputChange(
                          "imported_quantity",
                          parseInt(e.target.value) || 0
                        )
                      }
                      className="!bg-white text-black w-20"
                    />
                  ) : (
                    displayData.imported_quantity
                  )}
                </div>
                <div className="bg-orange-500 text-white p-4 rounded-lg">
                  Available Qty:{" "}
                  {isEditing ? (
                    <CustomInput
                      disabled
                      type="number"
                      value={formData?.available_quantity.toString() || "0"}
                      onChange={(e) =>
                        handleInputChange(
                          "available_quantity",
                          parseInt(e.target.value) || 0
                        )
                      }
                      className="!bg-white text-black w-20"
                    />
                  ) : (
                    displayData.available_quantity
                  )}
                </div>
                <div className="bg-orange-500 text-white p-4 rounded-lg">
                  Unit Price:{" "}
                  {isEditing ? (
                    <CustomInput
                      type="number"
                      disabled
                      value={formData?.unit_price.toString() || "0"}
                      onChange={(e) =>
                        handleInputChange(
                          "unit_price",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="!bg-white text-black w-24"
                    />
                  ) : (
                    `${formatCurrency(displayData.unit_price)}`
                  )}
                </div>
                <div className="bg-orange-500 text-white p-4 rounded-lg">
                  Total: {formatCurrency(displayData.total_price)}
                </div>
                <div className="bg-orange-500 text-white p-4 rounded-lg">
                  Paid: {formatCurrency(displayData.paid_amount)}
                </div>
                <div className="bg-orange-500 text-white p-4 rounded-lg">
                  Due: {formatCurrency(displayData.due_amount)}
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-orange-600 mb-3">
                  Dates
                </h3>
                <div className="space-y-2 text-orange-500">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Imported:{" "}
                      {isEditing ? (
                        <CustomInput
                          type="date"
                          value={formData?.imported_date?.split("T")[0] || ""}
                          onChange={(e) =>
                            handleInputChange("imported_date", e.target.value)
                          }
                        />
                      ) : (
                        new Date(displayData.imported_date).toLocaleDateString()
                      )}
                    </span>
                  </div>
                  {/* <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Expired:{" "}
                      {isEditing ? (
                        <CustomInput
                          type="date"
                          value={formData?.expired_date?.split("T")[0] || ""}
                          onChange={(e) =>
                            handleInputChange("expired_date", e.target.value)
                          }
                        />
                      ) : (
                        new Date(displayData.expired_date).toLocaleDateString()
                      )}
                    </span>
                  </div> */}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-orange-600 mb-3">
                  Notes
                </h3>
                {isEditing ? (
                  <textarea
                    value={formData?.extra_note || ""}
                    onChange={(e) =>
                      handleInputChange("extra_note", e.target.value)
                    }
                    className="p-2 border border-orange-300 rounded w-full text-black"
                  />
                ) : (
                  <p className="text-gray-700">{displayData.extra_note}</p>
                )}
              </div>
            </div>

            {/* Timestamps */}
            {/* <div className="border-t pt-4">
              <div className="flex items-center space-x-6 text-sm text-orange-500">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Created:{" "}
                    {new Date(displayData.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Updated:{" "}
                    {new Date(displayData.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewStock;
