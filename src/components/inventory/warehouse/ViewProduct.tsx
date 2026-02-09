"use client";
import { PRODUCTS_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Package,
  AlertCircle,
  Tag,
  Barcode,
  Calendar,
  Info,
  Edit2,
  ArrowLeft,
  BadgeQuestionMarkIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Product } from "@/hooks/inventory/useProducts";
import { Button } from "@/components/ui/button";
import Swal from "sweetalert2";
import { useInfiniteInventoryColor } from "@/hooks/useInfiniteInventoryColor";
import { useInfiniteBrand } from "@/hooks/useInfiniteBrand";
import { useInfiniteUnit } from "@/hooks/useInfiniteUnit";
import { useInfiniteInventoryCategory } from "@/hooks/useInfiniteInventoryCategory";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import FileUpload from "@/components/shared/custom/FileUpload";
import { Textarea } from "@/components/ui/textarea";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

const ViewProduct = ({ id }: { id: number }) => {
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const editProducts = checkAccess("product.update");
  const viewProduct = checkAccess("product.view");
  const [product, setProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { token, user } = useSelector((state: RootState) => state.user);

  const colorList = checkAccess("color.list");
  const categoryList = checkAccess("category.list");
  const brandList = checkAccess("brand.list");
  const unitList = checkAccess("measurement-unit.list");

  const {
    color: colors,
    hasMore: hasMoreColor,
    loadMore: loadMoreColor,
    loading: colorLoading,
    setSearch: setColorSearch,
  } = useInfiniteInventoryColor({ hasPermission: colorList });
  const {
    brands,
    hasMore: hasMoreBrand,
    loadMore: loadMoreBrand,
    loading: brandLoading,
    setSearch: setBrandSearch,
  } = useInfiniteBrand({ hasPermission: brandList });
  const {
    units,
    hasMore: hasMoreUnit,
    loadMore: loadMoreUnit,
    loading: unitLoading,
    setSearch: setUnitSearch,
  } = useInfiniteUnit({ hasPermission: unitList });
  const {
    categories,
    hasMore: hasMoreCategory,
    loadMore: loadMoreCategory,
    loading: categoryLoading,
    setSearch: setCategorySearch,
  } = useInfiniteInventoryCategory({ hasPermission: categoryList });

  useEffect(() => {
    if (!viewProduct) {
      return;
    }
    (async () => {
      if (!id) {
        setProduct(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${PRODUCTS_API}/${id}`, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();

        if (json.success) {
          setProduct(json.data);
          setFormData(json.data);
        } else {
          setError(json.message || "Product not found");
          setProduct(null);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        setError("Failed to fetch product details");
        setProduct(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  const handleEdit = () => {
    setIsEditing(true);
    setFormData({ ...product! });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({ ...product! });
  };

  const handleSave = async () => {
    if (!formData) return;
    console.log(formData);
    try {
      setSaving(true);

      let body: BodyInit;
      let headers: HeadersInit = {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      };

      if (formData.image instanceof File) {
        const payload = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            payload.append(key, value as any);
          }
        });
        body = payload;
      } else {
        headers["Content-Type"] = "application/json";
        const { image, ...rest } = formData;
        body = JSON.stringify(rest);
      }

      const res = await fetch(`${PRODUCTS_API}/${id}`, {
        method: "POST",
        headers,
        body,
      });
      const json = await res.json();

      if (json.success) {
        setProduct(json.data);
        setFormData(json.data);
        setIsEditing(false);
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: json.message || "Product updated successfully.",
        });
      } else {
        setError(json.message || "Failed to update product");
      }
    } catch (error) {
      console.error("Error updating product:", error);
      setError("Failed to update product");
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
      <div className="min-h-screen bg-orange-50 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg border border-orange-200 p-6 md:p-8">
            <div className="flex items-center justify-center space-x-3 mb-8">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-200 border-t-orange-600"></div>
              <span className="text-lg font-medium text-orange-800">
                Loading product details...
              </span>
            </div>

            <div className="animate-pulse">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="lg:w-1/3">
                  <div className="bg-orange-100 rounded-lg h-64 w-full"></div>
                </div>
                <div className="lg:w-2/3 space-y-4">
                  <div className="h-8 bg-orange-100 rounded w-3/4"></div>
                  <div className="h-4 bg-orange-100 rounded w-1/2"></div>
                  <div className="h-4 bg-orange-100 rounded w-full"></div>
                  <div className="h-4 bg-orange-100 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!viewProduct) {
    return <Unauthorized requiredPermission="product.view" />;
  }

  // Error/Not Found State
  if (error || !product) {
    return (
      <div className="min-h-screen bg-orange-50 p-4 md:p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg border border-orange-200 p-8 text-center">
            <div className="flex justify-center mb-6">
              <AlertCircle className="h-16 w-16 text-orange-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Product Not Found
            </h2>
            <p className="text-gray-600 mb-6">
              {error ||
                "The product you're looking for doesn't exist or has been removed."}
            </p>
            <button
              onClick={() => router.push("/inventory/warehouse")}
              className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayData = isEditing ? formData! : product;

  return (
    <div className="min-h-screen bg-orange-50">
      <div className="">
        {viewProduct && (
          <div className="">
            <div className="bg-white rounded-lg shadow-lg border border-orange-200 overflow-hidden">
              {/* Header */}
              <div className="bg-orange-600 text-white p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => router.push("/inventory/warehouse")}
                      className="flex items-center gap-2 text-white hover:text-orange-100 transition-colors"
                      title="Back to product list"
                    >
                      <ArrowLeft className="w-6 h-6" />
                    </button>
                    <Package className="h-7 w-7 md:h-8 md:w-8 flex-shrink-0" />
                    <div className="min-w-0">
                      <h1 className="text-xl md:text-2xl font-bold truncate">
                        {isEditing ? (
                          <input
                            type="text"
                            value={formData?.name || ""}
                            onChange={(e) =>
                              handleInputChange("name", e.target.value)
                            }
                            className="bg-transparent border-b-2 border-white border-opacity-50 focus:border-opacity-100 outline-none text-xl md:text-2xl font-bold text-white placeholder-white placeholder-opacity-70 w-full px-2 py-1"
                            placeholder="Product Name"
                          />
                        ) : (
                          displayData.name
                        )}
                      </h1>
                      {!isEditing && (
                        <p className="text-orange-100 text-sm mt-1">
                          SKU: {displayData.sku}
                        </p>
                      )}
                    </div>
                  </div>
                  {editProducts && (
                    <div className="flex space-x-2">
                      {isEditing ? (
                        <>
                          <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="bg-white hover:bg-orange-50 text-orange-600 font-medium"
                          >
                            {saving ? "Saving..." : "Save"}
                          </Button>
                          <Button
                            onClick={handleCancel}
                            className="bg-transparent border-2 border-white text-white hover:bg-white hover:bg-opacity-20 font-medium"
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button onClick={handleEdit} variant={"secondary"}>
                          <Edit2 />
                          Edit
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Main Content */}
              <div className="p-4 md:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                  {/* Product Image */}
                  <div className="lg:col-span-1">
                    <div className=" rounded-lg ">
                      {isEditing ? (
                        <div>
                          {typeof formData?.image === "string" &&
                          formData.image.length ? (
                            <div className="space-y-3">
                              <img
                                src={formData.image}
                                alt="Product"
                                className="w-full h-64 object-contain rounded"
                              />
                              <button
                                onClick={() =>
                                  setFormData(
                                    (prev) => prev && { ...prev, image: "" }
                                  )
                                }
                                className="w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded font-medium transition-colors"
                              >
                                Remove Image
                              </button>
                            </div>
                          ) : (
                            <FileUpload
                              file={formData?.image || ""}
                              onChange={(e) =>
                                setFormData(
                                  (prev) => prev && { ...prev, image: e }
                                )
                              }
                            />
                          )}
                        </div>
                      ) : (
                        <div>
                          {displayData.image ? (
                            <img
                              src={displayData.image}
                              alt={displayData.name}
                              className="w-full h-64 object-contain rounded"
                              onError={(e) => {
                                e.currentTarget.src =
                                  "/api/placeholder/300/300";
                              }}
                            />
                          ) : (
                            <div className="w-full h-64 flex items-center justify-center bg-gray-100 rounded">
                              <p className="text-gray-500 text-center px-4">
                                No image added for this product
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Barcode */}
                    {!isEditing && displayData.barcode && (
                      <div className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <img
                          src={displayData.barcode}
                          alt="Product Barcode"
                          className="mx-auto max-w-full h-16 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Basic Information */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-orange-500">
                        Product Information
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Category */}
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Tag className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-gray-600 block mb-1">
                              Category
                            </span>
                            {isEditing ? (
                              <div>
                                {categoryList ? (
                                  <CustomSelect
                                    options={categories.map((c) => ({
                                      label: c.name,
                                      value: String(c.id),
                                    }))}
                                    value={
                                      formData?.category?.id
                                        ? String(formData.category.id)
                                        : ""
                                    }
                                    onChange={(value) =>
                                      setFormData({
                                        ...formData!,
                                        category: categories.find(
                                          (c) => String(c.id) === value
                                        )!,
                                      })
                                    }
                                    placeholder="Select Category"
                                    onSearchChange={setCategorySearch}
                                    debounceMs={400}
                                    hasMore={hasMoreCategory}
                                    loading={categoryLoading}
                                    onLoadMore={loadMoreCategory}
                                    minSearchLength={2}
                                  />
                                ) : (
                                  <p className="text-red-500 text-sm">
                                    Permission denied for category list.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="font-medium text-gray-800 block truncate">
                                {displayData?.category?.name || "N/A"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Brand */}
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Package className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-gray-600 block mb-1">
                              Brand
                            </span>
                            {isEditing ? (
                              <div>
                                {brandList ? (
                                  <CustomSelect
                                    options={brands.map((b) => ({
                                      label: b.name,
                                      value: String(b.id),
                                    }))}
                                    value={
                                      formData?.brand?.id
                                        ? String(formData.brand.id)
                                        : ""
                                    }
                                    onChange={(value) =>
                                      setFormData({
                                        ...formData!,
                                        brand: brands.find(
                                          (b) => String(b.id) === value
                                        )!,
                                      })
                                    }
                                    placeholder="Select Brand"
                                    onSearchChange={setBrandSearch}
                                    debounceMs={400}
                                    hasMore={hasMoreBrand}
                                    loading={brandLoading}
                                    onLoadMore={loadMoreBrand}
                                    minSearchLength={2}
                                  />
                                ) : (
                                  <p className="text-red-500 text-sm">
                                    Permission denied for brand list.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="font-medium text-gray-800 block truncate">
                                {displayData.brand.name}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Color */}
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className="h-5 w-5 rounded-full border-2 border-orange-500 flex-shrink-0 mt-0.5"></div>
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-gray-600 block mb-1">
                              Color
                            </span>
                            {isEditing ? (
                              <div>
                                {colorList ? (
                                  <CustomSelect
                                    options={colors.map((c) => ({
                                      label: c.name,
                                      value: String(c.id),
                                    }))}
                                    value={
                                      formData?.color?.id
                                        ? String(formData.color.id)
                                        : ""
                                    }
                                    onChange={(value) =>
                                      setFormData({
                                        ...formData!,
                                        color: colors.find(
                                          (c) => String(c.id) === value
                                        )!,
                                      })
                                    }
                                    placeholder="Select Color"
                                    onSearchChange={setColorSearch}
                                    debounceMs={400}
                                    hasMore={hasMoreColor}
                                    loading={colorLoading}
                                    onLoadMore={loadMoreColor}
                                    minSearchLength={2}
                                  />
                                ) : (
                                  <p className="text-red-500 text-sm">
                                    Permission denied for color list.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="font-medium text-gray-800 block truncate">
                                {displayData.color.name}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Units */}
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Barcode className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-gray-600 block mb-1">
                              Measurement Unit
                            </span>
                            {isEditing ? (
                              <div>
                                {unitList ? (
                                  <CustomSelect
                                    options={units.map((u) => ({
                                      label: u.name,
                                      value: String(u.id),
                                    }))}
                                    value={
                                      formData?.measurementUnit?.id
                                        ? String(formData.measurementUnit.id)
                                        : ""
                                    }
                                    onChange={(value) =>
                                      setFormData({
                                        ...formData!,
                                        measurementUnit: units.find(
                                          (u) => String(u.id) === value
                                        )!,
                                      })
                                    }
                                    placeholder="Select Unit"
                                    onSearchChange={setUnitSearch}
                                    debounceMs={400}
                                    hasMore={hasMoreUnit}
                                    loading={unitLoading}
                                    onLoadMore={loadMoreUnit}
                                    minSearchLength={2}
                                  />
                                ) : (
                                  <p className="text-red-500 text-sm">
                                    Permission denied for unit list.
                                  </p>
                                )}
                              </div>
                            ) : (
                              <span className="font-medium text-gray-800 block truncate">
                                {displayData.measurementUnit.name}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Model Number */}
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Barcode className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-gray-600 block mb-1">
                              Model Number
                            </span>
                            {isEditing ? (
                              <CustomInput
                                value={formData?.model_number || ""}
                                onChange={(e) =>
                                  handleInputChange(
                                    "model_number",
                                    e.target.value
                                  )
                                }
                                placeholder="Model Number"
                              />
                            ) : (
                              <span className="font-medium text-gray-800 block truncate">
                                {displayData.model_number}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Barcode className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-gray-600 block mb-1">
                              Product Grade
                            </span>
                            {isEditing ? (
                              <CustomBasicSelect
                                className="max-w-[200px]"
                                data={[
                                  { label: "Multigrade", value: "multigrade" },
                                  { label: "Monograde", value: "monograde" },
                                ]}
                                value={formData?.product_grade!}
                                onChange={(e) =>
                                  handleInputChange("product_grade", e)
                                }
                              />
                            ) : (
                              <span className="font-medium capitalize text-gray-800 text-sm">
                                {displayData.product_grade}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Serial Number */}
                        {!isEditing && (
                          <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                            <Info className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <span className="text-sm text-gray-600 block mb-1">
                                Serial Number
                              </span>
                              <span className="font-medium text-gray-800 block truncate">
                                {displayData.serial_number}
                              </span>
                            </div>
                          </div>
                        )}
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Barcode className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <span className="text-sm text-gray-600 block mb-1">
                              Pack Size {isEditing ? "(in Liter)" : ""}
                            </span>
                            {(isEditing && Number(product.pack_size) === 0) ||
                            (isEditing && displayData.stocks.length === 0) ? (
                              <CustomInput
                                value={formData?.pack_size.toString() || ""}
                                onChange={(e) =>
                                  handleInputChange("pack_size", e.target.value)
                                }
                                placeholder="Pack Size"
                              />
                            ) : (
                              <span className="font-medium capitalize text-gray-800 text-sm">
                                {displayData.pack_size || "--"} Liter
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-orange-500">
                        Description
                      </h3>
                      {isEditing ? (
                        <Textarea
                          value={formData?.description || ""}
                          onChange={(e) =>
                            handleInputChange("description", e.target.value)
                          }
                          className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent h-24 resize-none"
                          placeholder="Product description"
                        />
                      ) : (
                        <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">
                          {displayData.description}
                        </p>
                      )}
                    </div>

                    {/* Pricing Information */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-orange-500">
                        Pricing
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {user && user.user_type === "admin" && (
                          <div className="bg-orange-500 p-4 md:p-5 rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-sm text-white font-medium">
                                Purchase Price
                              </span>
                            </div>
                            {isEditing ? (
                              <CustomInput
                                type="number"
                                value={formData?.purchase_price || ""}
                                onChange={(e) =>
                                  handleInputChange(
                                    "purchase_price",
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="w-full p-2 rounded bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                                placeholder="0.00"
                              />
                            ) : (
                              <span className="text-xl md:text-2xl font-bold text-white block">
                                {formatCurrency(displayData.purchase_price)}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="bg-orange-500 p-4 md:p-5 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-sm text-white font-medium">
                              Selling Price
                            </span>
                          </div>
                          {isEditing ? (
                            <CustomInput
                              type="number"
                              value={formData?.selling_price || ""}
                              onChange={(e) =>
                                handleInputChange(
                                  "selling_price",
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-full p-2 rounded bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-white"
                              placeholder="0.00"
                            />
                          ) : (
                            <span className="text-xl md:text-2xl font-bold text-white block">
                              {formatCurrency(displayData.selling_price)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Additional Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-orange-500">
                          Product Details
                        </h3>
                        <div className="space-y-3">
                          {/* <div className="flex justify-between items-center p-2 bg-gray-50 rounded gap-4">
                            <span className="text-gray-600 text-sm">Type:</span>
                            {isEditing ? (
                              <CustomBasicSelect
                                className="max-w-[200px]"
                                data={[
                                  { label: "Physical", value: "physical" },
                                  { label: "Digital", value: "digital" },
                                  { label: "Service", value: "service" },
                                  { label: "Bundle", value: "bundle" },
                                ]}
                                value={formData?.product_type || ""}
                                onChange={(e) =>
                                  handleInputChange("product_type", e)
                                }
                              />
                            ) : (
                              <span className="font-medium capitalize text-gray-800 text-sm">
                                {displayData.product_type}
                              </span>
                            )}
                          </div> */}

                          {/* <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600 text-sm">
                              Color:
                            </span>
                            {isEditing ? (
                              <CustomBasicSelect
                                className="max-w-[200px]"
                                data={colors.map((item) => ({
                                  label: item.name,
                                  value: item.id.toString(),
                                }))}
                                value={formData?.color.id.toString()!}
                                onChange={(e) => handleInputChange("color", e)}
                              />
                            ) : (
                              <span className="font-medium text-gray-800 text-sm">
                                {displayData.color.name}
                              </span>
                            )}
                          </div> */}
                          {/* <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600 text-sm">Unit:</span>
                            {isEditing ? (
                              <CustomBasicSelect
                                className="max-w-[200px]"
                                data={units.map((item) => ({
                                  label: item.name,
                                  value: item.id.toString(),
                                }))}
                                value={formData?.measurementUnit.id.toString()!}
                                onChange={(e) =>
                                  handleInputChange("measurementUnit", e)
                                }
                              />
                            ) : (
                              <span className="font-medium text-gray-800 text-sm">
                                {displayData.measurementUnit.name}
                              </span>
                            )}
                          </div> */}
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600 text-sm">
                              Stock Warning:
                            </span>
                            {isEditing ? (
                              <div>
                                <CustomInput
                                  type="number"
                                  value={
                                    formData?.stock_warning_qty.toString() || ""
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      "stock_warning_qty",
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                  className="max-w-[200px]"
                                  placeholder="0"
                                />
                              </div>
                            ) : (
                              <span className="font-medium text-gray-800 text-sm">
                                {displayData.stock_warning_qty} units
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-orange-500">
                          Status & Policies
                        </h3>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600 text-sm">
                              Status:
                            </span>
                            {isEditing ? (
                              <CustomBasicSelect
                                className="max-w-[200px]"
                                data={[
                                  { label: "Active", value: "active" },
                                  { label: "Inactive", value: "inactive" },
                                ]}
                                value={formData?.status || ""}
                                onChange={(e) => handleInputChange("status", e)}
                              />
                            ) : (
                              <span
                                className={`px-3 py-1 rounded-full capitalize text-xs font-medium ${
                                  displayData.status === "active"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {displayData.status}
                              </span>
                            )}
                          </div>
                          {/* <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600 text-sm">
                              Refundable:
                            </span>
                            {isEditing ? (
                              <CustomBasicSelect
                                className="max-w-[200px]"
                                data={[
                                  { label: "Yes", value: "true" },
                                  { label: "No", value: "false" },
                                ]}
                                value={
                                  formData?.is_refundable ? "true" : "false"
                                }
                                onChange={(e) =>
                                  handleInputChange("is_refundable", e)
                                }
                              />
                            ) : (
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  displayData.is_refundable === "1"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {displayData.is_refundable ? "Yes" : "No"}
                              </span>
                            )}
                          </div> */}
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600 text-sm">
                              Discount:
                            </span>
                            {isEditing ? (
                              <div className="flex space-x-2">
                                <div>
                                  <CustomInput
                                    type="number"
                                    value={formData?.discount_value || ""}
                                    onChange={(e) =>
                                      handleInputChange(
                                        "discount_value",
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                    className="!max-w-[150px] !py-1.5"
                                    placeholder="0"
                                  />
                                </div>
                                <div>
                                  <CustomBasicSelect
                                    className="!max-w-[200px] w-[200px]"
                                    data={[
                                      { label: "৳ Fixed", value: "fixed" },
                                      { label: "% Percent", value: "percent" },
                                    ]}
                                    value={formData?.discount_type || "fixed"}
                                    onChange={(e) =>
                                      handleInputChange("discount_type", e)
                                    }
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="font-medium text-gray-800 text-sm">
                                {displayData.discount_value}{" "}
                                {displayData.discount_type === "fixed"
                                  ? "৳"
                                  : "%"}
                              </span>
                            )}
                          </div>
                          <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-gray-600 text-sm">Tax:</span>
                            {isEditing ? (
                              <div className="flex space-x-2">
                                <div>
                                  <CustomInput
                                    type="number"
                                    value={formData?.tax_percent || ""}
                                    onChange={(e) =>
                                      handleInputChange(
                                        "tax_percent",
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                    className="!max-w-[150px] !py-1.5"
                                    placeholder="0"
                                  />
                                </div>
                                <div>
                                  <CustomBasicSelect
                                    className="!max-w-[200px] w-[200px]"
                                    data={[
                                      {
                                        label: "Inclusive",
                                        value: "inclusive",
                                      },
                                      {
                                        label: "Exclusive",
                                        value: "exclusive",
                                      },
                                    ]}
                                    value={formData?.tax_type || ""}
                                    onChange={(e) =>
                                      handleInputChange("tax_type", e)
                                    }
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="font-medium text-gray-800 text-sm">
                                {displayData.tax_percent}% (
                                {displayData.tax_type})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Timestamps */}
                    <div className="border-t border-gray-200 pt-4 mt-6">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-2 sm:space-y-0 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-orange-500" />
                          <span>
                            Created:{" "}
                            {new Date(
                              displayData.created_at
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-orange-500" />
                          <span>
                            Updated:{" "}
                            {new Date(
                              displayData.updated_at
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stock Details Table */}
                {!isEditing && product?.stocks && product.stocks.length > 0 && (
                  <div className="p-4 md:p-6 ">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b-2 border-orange-600">
                      Stock Details
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-orange-200">
                        <thead className="bg-orange-600">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                              Batch No
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                              Imported Qty
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                              Available Qty
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                              Unit Price
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                              Total Price
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider hidden md:table-cell">
                              Imported Date
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider hidden lg:table-cell">
                              Expired Date
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-orange-100">
                          {product.stocks.map((stock, index) => (
                            <tr
                              key={stock.id}
                              className={
                                index % 2 === 0 ? "bg-white" : "bg-orange-50"
                              }
                            >
                              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                {stock.batch_no || "N/A"}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                {stock.imported_quantity}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 font-semibold">
                                {stock.available_quantity}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                {formatCurrency(stock.unit_price)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 font-semibold">
                                {formatCurrency(stock.total_price)}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 hidden md:table-cell">
                                {stock.imported_date
                                  ? new Date(
                                      stock.imported_date
                                    ).toLocaleDateString()
                                  : "N/A"}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 hidden lg:table-cell">
                                {stock.expired_date
                                  ? new Date(
                                      stock.expired_date
                                    ).toLocaleDateString()
                                  : "N/A"}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm">
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                                    stock.status === "available"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-red-100 text-red-700"
                                  }`}
                                >
                                  {stock.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewProduct;
