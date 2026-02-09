"use client";

import React, { Dispatch, SetStateAction, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

import { Plus, Save, X, Package, Settings, Info } from "lucide-react";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { PRODUCTS_API } from "@/api/api";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import FileUpload from "@/components/shared/custom/FileUpload";
import CustomRadio from "@/components/shared/custom/CustomRadio";
import { Product } from "@/hooks/inventory/useProducts";
import { useInfiniteInventoryColor } from "@/hooks/useInfiniteInventoryColor";
import { useInfiniteBrand } from "@/hooks/useInfiniteBrand";
import { useInfiniteUnit } from "@/hooks/useInfiniteUnit";
import { useInfiniteInventoryCategory } from "@/hooks/useInfiniteInventoryCategory";
import useCheckPermission from "@/hooks/useCheckPermission";
import CustomInput from "@/components/shared/custom/CustomInput";

interface Props {
  setProducts: Dispatch<SetStateAction<Product[] | null>>;
}

const AddProduct = ({ setProducts }: Props) => {
  const { checkAccess } = useCheckPermission();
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

  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { token, error } = useSelector((state: RootState) => state.user);

  const defaultValue = {
    category_id: "",
    brand_id: "",
    color_id: "",
    measurement_unit_id: "",
    name: "",
    product_type: "physical" as "physical" | "digital" | "service" | "bundle",
    image: "" as File | string,
    model_number: "",
    description: "",
    purchase_price: "0",
    selling_price: "0",
    discount_value: "",
    discount_type: "fixed" as "fixed" | "percent",
    tax_percent: "",
    tax_type: "inclusive" as "inclusive" | "exclusive",
    stock_warning_qty: 0,
    product_grade: "monograde" as "monograde" | "multigrade",
    is_refundable: 1,
    status: "active" as "active" | "inactive",
    pack_size: 0,
  };
  const [editData, setEditData] = useState(defaultValue);

  const handleOpenAddModal = () => {
    setOpenAddModal((prev) => !prev);
    dispatch(setError(null));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(editData).forEach(([key, value]) => {
        formData.append(key, value as string);
      });

      if (editData.image instanceof File) {
        formData.append("image", editData.image);
      }

      const res = await fetch(PRODUCTS_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await res.json();
      if (result.success) {
        setProducts((prev) => [result.data, ...(prev || [])]);
        setOpenAddModal(false);
        Swal.fire("Success", result.message || "Product added", "success");
        setEditData(defaultValue);
        dispatch(setError(null));
      } else {
        dispatch(setError(result.message || "Failed to add product"));
      }
    } catch (err) {
      console.error(err);
      dispatch(setError("Something went wrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
      <DialogTrigger asChild>
        <Button
          onClick={handleOpenAddModal}
          variant={"primary"}
          // className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 border-0"
        >
          <Plus className="mr h-4 w-4" />
          Add Product
        </Button>
      </DialogTrigger>
      <DialogContent className="md:min-w-2xl max-w-6xl max-h-[90vh] overflow-y-auto p-0">
        <div className="p-6">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <Package className="h-6 w-6 text-orange-500" />
              Add New Product
            </DialogTitle>
            <DialogDescription className="text-gray-600 mt-2">
              Create a new product by filling in the details below
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Basic Information */}
            <Card className="border-orange-100">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Info className="h-5 w-5 text-orange-500" />
                  <h3 className="text-lg font-medium text-gray-900">
                    Basic Information
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Product Name
                    </Label>
                    <CustomInput
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                      placeholder="Enter product name"
                      className="!w-full"
                    />
                  </div>

                  <div>
                    {categoryList ? (
                      <CustomSelect
                        options={categories.map((c) => ({
                          label: c.name,
                          value: String(c.id),
                        }))}
                        value={editData.category_id}
                        onChange={(value) =>
                          setEditData({ ...editData, category_id: value })
                        }
                        placeholder="Select category"
                        onSearchChange={setCategorySearch}
                        debounceMs={400}
                        hasMore={hasMoreCategory}
                        loading={categoryLoading}
                        minSearchLength={2}
                        onLoadMore={loadMoreCategory}
                      />
                    ) : (
                      <p className="text-red-500">
                        Permission denied for category list.
                      </p>
                    )}
                  </div>

                  <div>
                    {brandList ? (
                      <CustomSelect
                        options={brands.map((c) => ({
                          label: c.name,
                          value: String(c.id),
                        }))}
                        value={editData.brand_id}
                        onChange={(value) =>
                          setEditData({ ...editData, brand_id: value })
                        }
                        placeholder="Select brand"
                        debounceMs={400}
                        hasMore={hasMoreBrand}
                        loading={brandLoading}
                        minSearchLength={2}
                        onLoadMore={loadMoreBrand}
                        onSearchChange={setBrandSearch}
                      />
                    ) : (
                      <p className="text-red-500">
                        Permission denied for brand list.
                      </p>
                    )}
                  </div>

                  <div>
                    {colorList ? (
                      <CustomSelect
                        options={colors.map((c) => ({
                          label: c.name,
                          value: String(c.id),
                        }))}
                        value={editData.color_id}
                        onChange={(value) =>
                          setEditData({ ...editData, color_id: value })
                        }
                        placeholder="Select color"
                        hasMore={hasMoreColor}
                        loading={colorLoading}
                        minSearchLength={2}
                        onLoadMore={loadMoreColor}
                        onSearchChange={setColorSearch}
                      />
                    ) : (
                      <p className="text-red-500">
                        Permission denied for color list.
                      </p>
                    )}
                  </div>

                  <div>
                    {unitList ? (
                      <CustomSelect
                        options={units.map((c) => ({
                          label: c.name,
                          value: String(c.id),
                        }))}
                        value={editData.measurement_unit_id}
                        onChange={(value) =>
                          setEditData({
                            ...editData,
                            measurement_unit_id: value,
                          })
                        }
                        placeholder="Select unit"
                        debounceMs={400}
                        hasMore={hasMoreUnit}
                        loading={unitLoading}
                        minSearchLength={2}
                        onLoadMore={loadMoreUnit}
                        onSearchChange={setUnitSearch}
                      />
                    ) : (
                      <p className="text-red-500">
                        Permission denied for unit list.
                      </p>
                    )}
                  </div>
                  <div>
                    <CustomInput
                      label="Pack Size (In Liter)"
                      type="number"
                      required
                      value={editData.pack_size.toString()}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          pack_size: parseFloat(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Description
                    </Label>
                    <Textarea
                      value={editData.description}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          description: e.target.value,
                        })
                      }
                      className={`
            w-full px-4 py-2 
            bg-orange-50/25 
            border-2 rounded-lg
            text-orange-900 placeholder-orange-800
            transition-all duration-200
            focus:outline-none 
            disabled:opacity-50 disabled:cursor-not-allowed
            focus:order-orange-500
          `}
                      placeholder="Enter product description"
                      rows={3}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <FileUpload
                      file={editData.image}
                      onChange={(file) =>
                        setEditData({ ...editData, image: file })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card className="border-orange-100">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Pricing & Tax
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <CustomInput
                      label="Purchase Price"
                      type="number"
                      value={editData.purchase_price}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          purchase_price: e.target.value,
                        })
                      }
                      placeholder="Enter purchase price"
                    />
                  </div>

                  <div>
                    <CustomInput
                      label="Selling Price"
                      type="number"
                      value={editData.selling_price}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          selling_price: e.target.value,
                        })
                      }
                      placeholder="Enter selling price"
                    />
                  </div>

                  {/* <div>
                    <Label className="text-sm font-medium text-gray-700">
                      Discount Value
                    </Label>
                    <CustomInput
                      type="number"
                      value={editData.discount_value}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const price = Number(editData.selling_price)
                        if (editData.discount_type === "fixed") {
                          if (val > price) {
                            setEditData({
                              ...editData,
                              discount_value: editData.selling_price,
                            })
                            return;
                          }
                        } else if (editData.discount_type === "percent") {
                          if (val > 100) {
                            setEditData({
                              ...editData,
                              discount_value: "100",
                            })
                            return;
                          }
                        }
                        setEditData({
                          ...editData,
                          discount_value: e.target.value,
                        })
                      }
                      }
                      className="mt-1 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                      placeholder="0.00"
                    />
                  </div> */}
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-3 block">
                      Tax Type
                    </Label>
                    <CustomRadio
                      onChange={(value) =>
                        setEditData({
                          ...editData,
                          tax_type: value as "inclusive" | "exclusive",
                        })
                      }
                      options={[
                        { label: "Inclusive", value: "inclusive" },
                        { label: "Exclusive", value: "exclusive" },
                      ]}
                      value={editData.tax_type}
                      name="tax_type"
                    />
                  </div>
                  <div>
                    <CustomInput
                      label="Tax Percent"
                      type="number"
                      value={editData.tax_percent}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          tax_percent: e.target.value,
                        })
                      }
                      placeholder="Enter tax percent"
                    />
                  </div>

                  {/* <div>
                    <Label className="text-sm font-medium text-gray-700 mb-3 block">
                      Discount Type
                    </Label>
                    <CustomRadio
                      onChange={(value) => {
                        const newType = value as "fixed" | "percent";
                        const price = Number(editData.selling_price);
                        let discount = Number(editData.discount_value);

                        if (newType === "fixed" && discount > price) {
                          discount = price; // cap at selling_price
                        }

                        if (newType === "percent" && discount > 100) {
                          discount = 100; // cap at 100%
                        }

                        setEditData({
                          ...editData,
                          discount_type: newType,
                          discount_value: String(discount),
                        });
                      }}
                      options={[
                        { label: "Fixed", value: "fixed" },
                        { label: "Percent", value: "percent" },
                      ]}
                      value={editData.discount_type}
                      name="discount_type"
                    />
                  </div> */}
                </div>
              </CardContent>
            </Card>

            {/* Settings */}
            <Card className="border-orange-100">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Settings className="h-5 w-5 text-orange-500" />
                  <h3 className="text-lg font-medium text-gray-900">
                    Product Settings
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* <div>
                    <Label className="text-sm font-medium text-gray-700 mb-3 block">
                      Product Type
                    </Label>
                    <CustomRadio
                      onChange={(value) =>
                        setEditData({
                          ...editData,
                          product_type: value as
                            | "physical"
                            | "digital"
                            | "service"
                            | "bundle",
                        })
                      }
                      options={[
                        { label: "Physical", value: "physical" },
                        { label: "Digital", value: "digital" },
                        { label: "Service", value: "service" },
                        { label: "Bundle", value: "bundle" },
                      ]}
                      value={editData.product_type}
                      name="product_type"
                    />
                  </div> */}

                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-3 block">
                      Product Grade
                    </Label>
                    <CustomRadio
                      onChange={(value) =>
                        setEditData({
                          ...editData,
                          product_grade: value as "monograde" | "multigrade",
                        })
                      }
                      options={[
                        { label: "Monograde", value: "monograde" },
                        { label: "Multigrade", value: "multigrade" },
                      ]}
                      value={editData.product_grade}
                      name="product_grade"
                    />
                  </div>

                  {/* <div>
                    <Label className="text-sm font-medium text-gray-700 mb-3 block">
                      Refundable
                    </Label>
                    <CustomRadio
                      onChange={(value) =>
                        setEditData({
                          ...editData,
                          is_refundable: Number(value),
                        })
                      }
                      options={[
                        { label: "Yes", value: "1" },
                        { label: "No", value: "0" },
                      ]}
                      value={String(editData.is_refundable)}
                      name="is_refundable"
                    />
                  </div> */}

                  <div>
                    <Label className="text-sm font-medium text-gray-700">
                      Model Number
                    </Label>
                    <CustomInput
                      value={editData.model_number}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          model_number: e.target.value,
                        })
                      }
                      // className="mt-1 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                      placeholder="Enter model number"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-start gap-2">
                <X className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{error}</span>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end mt-8 gap-3 pt-6 border-t border-gray-100">
            <DialogClose asChild>
              <Button
                variant="outline"
                onClick={() => dispatch(setError(null))}
                className="border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                <X className=" h-4 w-4" /> Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handleSave}
              disabled={
                loading ||
                editData.name === "" ||
                editData.brand_id === "" ||
                editData.category_id === "" ||
                editData.color_id === "" ||
                !editData.pack_size ||
                editData.pack_size <= 0
              }
              variant={"primary"}
            >
              <Save className="h-4 w-4" />
              {loading ? "Saving..." : "Save Product"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddProduct;
