"use client";

import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Save, X, Package, Info, Loader, UserPlus } from "lucide-react";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { MATERIAL_STOCKS_API, SUPPLIERS_API } from "@/api/api";
import CustomSelect from "../../shared/custom/CustomSelect";
import { useInfiniteSuppliers } from "@/hooks/useInfiniteSuppliers";
import { useInfiniteUnit } from "@/hooks/useInfiniteUnit";
import { IMakeProductStock } from "@/hooks/make-products/useMakeProductStock";
import { useInfiniteRawMaterial } from "@/hooks/make-products/useInfiniteRawMaterial";
import { useInfiniteBrand } from "@/hooks/useInfiniteBrand";
import useCheckPermission from "@/hooks/useCheckPermission";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { generateInvoiceNumber, toYMD } from "@/lib/utils";
import CustomInput from "@/components/shared/custom/CustomInput";
import { toast } from "sonner";

interface Props {
  setMakeProductStock: Dispatch<SetStateAction<IMakeProductStock[] | null>>;
}

const AddMakeProductStock = ({ setMakeProductStock }: Props) => {
  const { checkAccess } = useCheckPermission();
  // const colorList = checkAccess("color.list");
  // const categoryList = checkAccess("category.list");
  // const brandList = checkAccess("brand.list");
  const unitList = checkAccess("measurement-unit.list");
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { token, error } = useSelector((state: RootState) => state.user);
  const supplierList = checkAccess("supplier.list");
  const [type, setType] = useState<"material" | "external">("material");

  // Inline supplier creation state
  const [openAddSupplierModal, setOpenAddSupplierModal] = useState(false);
  const [supplierLoading, setSupplierLoading] = useState(false);
  const [newSupplierData, setNewSupplierData] = useState({
    name: "",
    phone: "",
    email: "",
    company_name: "",
    address: "",
  });
  const {
    rawMaterial,
    loading: rawMaterialLoading,
    hasMore: hasMoreRawMaterial,
    loadMore: loadMoreRawMaterial,
    setSearch: setSearchRawMaterial,
  } = useInfiniteRawMaterial({ type });
  const {
    suppliers,
    loading: suppliersLoading,
    hasMore: hasMoreSuppliers,
    loadMore: loadMoreSuppliers,
    setSupplierType,
    refetch,
  } = useInfiniteSuppliers({
    hasPermission: supplierList && openAddModal,
    supplier_type: type,
  });
  const {
    units,
    loading: unitsLoading,
    hasMore: hasMoreUnits,
    loadMore: loadMoreUnits,
  } = useInfiniteUnit({ hasPermission: unitList });
  // const {
  //   brands,
  //   loading: brandsLoading,
  //   hasMore: hasMoreBrands,
  //   loadMore: loadMoreBrands,
  // } = useInfiniteBrand({ hasPermission: brandList });

  const [editData, setEditData] = useState({
    raw_material_id: 0,
    supplier_id: 0,
    measurement_unit_id: 0,
    brand_id: 0,
    batch_no: "",
    invoice_no: "",
    imported_quantity: 0,
    available_quantity: 0,
    unit_price: 0,
    total_price: 0,
    imported_date: toYMD(new Date()),
    expired_date: "",
    paid_amount: 0,
    due_amount: 0,
    reference_note: "",
    status: "available" as "available" | "expired" | "reserved",
  });

  useEffect(() => {
    setSupplierType(type);
    setEditData({
      raw_material_id: 0,
      supplier_id: 0,
      measurement_unit_id: 0,
      brand_id: 0,
      batch_no: `${generateInvoiceNumber("batch")}`,
      invoice_no: "",
      imported_quantity: 0,
      available_quantity: 0,
      unit_price: 0,
      total_price: 0,
      imported_date: toYMD(new Date()),
      expired_date: "",
      paid_amount: 0,
      due_amount: 0,
      reference_note: "",
      status: "available" as "available" | "expired" | "reserved",
    });
  }, [type]);
  useEffect(() => {
    if (openAddModal) {
      refetch();
    }
  }, [openAddModal]);

  const handleOpenAddModal = () => {
    setOpenAddModal((prev) => !prev);
    dispatch(setError(null));
    setEditData({
      raw_material_id: 0,
      supplier_id: 0,
      measurement_unit_id: 0,
      brand_id: 0,
      batch_no: `${generateInvoiceNumber("batch")}`,
      invoice_no: "",
      imported_quantity: 0,
      available_quantity: 0,
      unit_price: 0,
      total_price: 0,
      imported_date: toYMD(new Date()),
      expired_date: "",
      paid_amount: 0,
      due_amount: 0,
      reference_note: "",
      status: "available" as "available" | "expired" | "reserved",
    });
  };

  const handleAddSupplier = async () => {
    setSupplierLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", newSupplierData.name);
      formData.append("phone", newSupplierData.phone);
      formData.append("email", newSupplierData.email);
      formData.append("company_name", newSupplierData.company_name);
      formData.append("address", newSupplierData.address);
      formData.append("type", type);

      const response = await fetch(SUPPLIERS_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setOpenAddSupplierModal(false);
        // Auto-select the newly created supplier
        setEditData({ ...editData, supplier_id: result.data.id });
        // Refetch suppliers to update the list
        toast.success(result.message || "Supplier created successfully", {
          position: "top-center",
        });
        refetch();
        // Swal.fire({
        //   icon: "success",
        //   title: "Success",
        //   text: result.message || "Supplier created successfully",
        // });
        // Reset supplier form
        setNewSupplierData({
          name: "",
          phone: "",
          email: "",
          company_name: "",
          address: "",
        });
        dispatch(setError(null));
      } else {
        dispatch(setError(result.message || "Failed to create supplier"));
      }
    } catch (err) {
      console.error(err);
      dispatch(setError("Something went wrong"));
    } finally {
      setSupplierLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(editData).forEach(([key, value]) => {
        if (key === "brand_id") return;
        formData.append(key, String(value));
      });

      const res = await fetch(MATERIAL_STOCKS_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await res.json();
      if (result.success) {
        setMakeProductStock((prev) => [result.data, ...(prev || [])]);
        setOpenAddModal(false);
        Swal.fire("Success", result.message || "Stock added", "success");
        dispatch(setError(null));
      } else {
        dispatch(setError(result.message || "Failed to add stock"));
      }
    } catch (err) {
      console.error(err);
      dispatch(setError("Something went wrong"));
    } finally {
      setLoading(false);
      window.dispatchEvent(new Event("refresh-sidebar-counts"));
    }
  };

  return (
    <>
      <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
        <DialogTrigger asChild>
          <Button onClick={handleOpenAddModal} variant={"primary"}>
            <Plus className="mr-2 h-4 w-4" />
            Add Stock
          </Button>
        </DialogTrigger>

        <DialogContent className="md:min-w-2xl max-w-4xl max-h-[90vh] overflow-y-auto p-0">
          <div className="p-6">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
                <Package className="h-6 w-6 text-orange-500" />
                Add New Stock
              </DialogTitle>
              <DialogDescription className="text-gray-600 mt-2">
                Create a new stock by filling in the details below
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <Card className="border-orange-100">
                <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select type */}
                  <div>
                    <CustomBasicSelect
                      label="Select Material Type"
                      data={[
                        {
                          label: "Material",
                          value: "material",
                        },
                        {
                          label: "External",
                          value: "external",
                        },
                      ]}
                      value={type}
                      onChange={(value) => {
                        setType(value as "external" | "material");
                      }}
                      className="py-5"
                    />
                  </div>
                  {/* Raw Material Select */}
                  <div>
                    <CustomSelect
                      label={`${
                        type === "material"
                          ? "Raw Material"
                          : "External Material"
                      }`}
                      required
                      className="py-5"
                      options={rawMaterial.map((p) => ({
                        label: p.name,
                        value: String(p.id),
                      }))}
                      value={String(editData.raw_material_id)}
                      onChange={(value) =>
                        setEditData({
                          ...editData,
                          raw_material_id: Number(value),
                        })
                      }
                      placeholder={`Select ${
                        type === "material"
                          ? "Raw Material"
                          : "External Material"
                      }`}
                      onLoadMore={loadMoreRawMaterial}
                      hasMore={hasMoreRawMaterial}
                      loading={rawMaterialLoading}
                      onSearchChange={setSearchRawMaterial}
                    />
                  </div>

                  {/* Supplier Select */}
                  <div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <CustomSelect
                          label={
                            type === "material"
                              ? "Material Supplier"
                              : "External Supplier"
                          }
                          required
                          options={suppliers.map((p) => ({
                            label: `${p.company_name} - ${p.name}`,
                            value: String(p.id),
                          }))}
                          className="py-5"
                          onChange={(value) =>
                            setEditData({
                              ...editData,
                              supplier_id: Number(value),
                            })
                          }
                          placeholder="Select supplier"
                          value={String(editData.supplier_id)}
                          onLoadMore={loadMoreSuppliers}
                          hasMore={hasMoreSuppliers}
                          loading={suppliersLoading}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setOpenAddSupplierModal(true);
                          dispatch(setError(null));
                        }}
                        className="mb-0.5 h-[42px] border-orange-300 text-orange-600 hover:bg-orange-50"
                      >
                        <UserPlus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Unit Select */}
                  <div>
                    <CustomSelect
                      required
                      label="Measurement Unit"
                      className="py-5"
                      options={units.map((p) => ({
                        label: p.name,
                        value: String(p.id),
                      }))}
                      onChange={(value) =>
                        setEditData({
                          ...editData,
                          measurement_unit_id: Number(value),
                        })
                      }
                      placeholder="Select unit"
                      value={String(editData.measurement_unit_id)}
                      onLoadMore={loadMoreUnits}
                      hasMore={hasMoreUnits}
                      loading={unitsLoading}
                    />
                  </div>
                  {/* Category */}
                  {/* <div>
                  <CustomSelect
                    required
                    label="Brand"
                    className="py-5"
                    options={brands.map((p) => ({
                      label: p.name,
                      value: String(p.id),
                    }))}
                    onChange={(value) =>
                      setEditData({
                        ...editData,
                        brand_id: Number(value),
                      })
                    }
                    placeholder="Search brand"
                    value={String(editData.brand_id)}
                    onLoadMore={loadMoreBrands}
                    hasMore={hasMoreBrands}
                    loading={brandsLoading}
                  />
                </div> */}
                  {/* Batch No */}
                  <div>
                    <CustomInput
                      required
                      placeholder="Batch No"
                      label="Batch No"
                      value={editData.batch_no}
                      onChange={(e) =>
                        setEditData({ ...editData, batch_no: e.target.value })
                      }
                    />
                  </div>

                  {/* Invoice No */}
                  <div>
                    <CustomInput
                      placeholder="Invoice No"
                      label="Invoice No"
                      value={editData.invoice_no}
                      onChange={(e) =>
                        setEditData({ ...editData, invoice_no: e.target.value })
                      }
                    />
                  </div>

                  {/* Both imported_quantity and available_quantity */}
                  <div>
                    <CustomInput
                      required
                      label="Quantity"
                      type="number"
                      value={editData.imported_quantity.toString()}
                      min={0}
                      onChange={(e) => {
                        const newTotalPrice =
                          Number(e.target.value) * Number(editData.unit_price);
                        setEditData({
                          ...editData,
                          imported_quantity: Number(e.target.value),
                          available_quantity: Number(e.target.value),
                          total_price: newTotalPrice,
                          due_amount: newTotalPrice - editData.paid_amount,
                        });
                      }}
                    />
                  </div>
                  {/* Existing avainable quantity */}
                  {/* <div>
                  <Label>Available Quantity</Label>
                  <Input
                    type="number"
                    defaultValue={editData.available_quantity}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        available_quantity: Number(e.target.value),
                      })
                    }
                  />
                </div> */}

                  <div>
                    <CustomInput
                      required
                      label="Unit Price"
                      type="number"
                      value={editData.unit_price.toString()}
                      onChange={(e) => {
                        const newTotalPrice =
                          Number(e.target.value) *
                          Number(editData.imported_quantity);
                        setEditData({
                          ...editData,
                          unit_price: Number(e.target.value),
                          total_price: newTotalPrice,
                          due_amount: newTotalPrice - editData.paid_amount,
                        });
                      }}
                    />
                  </div>
                  <div>
                    <CustomInput
                      label="Paid Amount"
                      type="number"
                      value={editData.paid_amount.toString()}
                      onChange={(e) => {
                        if (Number(e.target.value) > editData.total_price) {
                          setEditData({
                            ...editData,
                            paid_amount: editData.total_price,
                            due_amount: 0,
                          });
                          return;
                        }
                        setEditData({
                          ...editData,
                          paid_amount: Number(e.target.value),
                          due_amount:
                            Number(editData.total_price) -
                            Number(e.target.value),
                        });
                      }}
                    />
                  </div>

                  <div>
                    <CustomInput
                      label="Due Amount"
                      type="number"
                      disabled
                      value={editData.due_amount.toString()}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          due_amount: Number(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div>
                    <CustomInput
                      disabled
                      label="Total Price"
                      type="number"
                      value={editData.total_price.toString()}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          total_price: Number(e.target.value),
                        })
                      }
                    />
                  </div>

                  {/* Imported Date */}
                  <div>
                    <Label>Imported Date</Label>
                    <CustomInput
                      type="date"
                      value={editData.imported_date}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          imported_date: e.target.value,
                        })
                      }
                    />
                  </div>

                  {/* Expired Date */}
                  {/* <div>
                  <Label>Expired Date</Label>
                  <CustomInput
                    type="date"
                    value={editData.expired_date}
                    onChange={(e) =>
                      setEditData({ ...editData, expired_date: e.target.value })
                    }
                  />
                </div> */}

                  {/* Status */}
                  {/* <div className="md:col-span-2">
                  <Label>Status</Label>
                  <CustomRadio
                    name="status"
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        status: e as "available" | "expired" | "reserved",
                      })
                    }
                    options={[
                      { label: "Available", value: "available" },
                      { label: "Expired", value: "expired" },
                      { label: "Reserved", value: "reserved" },
                    ]}
                    value={editData.status}
                  />
                </div> */}
                  {/* Extra Note */}
                  <div className="md:col-span-2">
                    <Label>Extra Note</Label>
                    <Textarea
                      value={editData.reference_note}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          reference_note: e.target.value,
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-start gap-2">
                  <X className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end mt-8 gap-3 pt-6 border-t border-gray-100">
              <DialogClose asChild>
                <Button
                  variant="outline"
                  onClick={() => dispatch(setError(null))}
                >
                  <X className="h-4 w-4" /> Cancel
                </Button>
              </DialogClose>
              <Button
                onClick={handleSave}
                disabled={
                  loading ||
                  !editData.raw_material_id ||
                  !editData.supplier_id ||
                  !editData.imported_quantity ||
                  !editData.unit_price ||
                  !editData.batch_no ||
                  !editData.supplier_id
                }
                variant={"primary"}
              >
                <Save className=" h-4 w-4" />
                {loading ? "Saving..." : "Save Stock"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Inline Add Supplier Dialog */}
      <Dialog
        open={openAddSupplierModal}
        onOpenChange={setOpenAddSupplierModal}
      >
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-orange-800">
              Add New Supplier
            </DialogTitle>
            <DialogDescription>
              Add supplier information below. The supplier will be automatically
              selected.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            {/* Company Name */}
            <div>
              <CustomInput
                required
                label="Supplier Company"
                type="text"
                value={newSupplierData.company_name}
                onChange={(e) =>
                  setNewSupplierData({
                    ...newSupplierData,
                    company_name: e.target.value,
                  })
                }
              />
            </div>

            {/* Supplier Name */}
            <div>
              <CustomInput
                label="Supplier Name"
                type="text"
                required
                value={newSupplierData.name}
                onChange={(e) =>
                  setNewSupplierData({
                    ...newSupplierData,
                    name: e.target.value,
                  })
                }
              />
            </div>

            {/* Phone */}
            <div>
              <CustomInput
                required
                label="Supplier Phone"
                type="tel"
                value={newSupplierData.phone}
                onChange={(e) =>
                  setNewSupplierData({
                    ...newSupplierData,
                    phone: e.target.value,
                  })
                }
              />
            </div>

            {/* Email */}
            <div>
              <CustomInput
                label="Supplier Email"
                type="email"
                value={newSupplierData.email}
                onChange={(e) =>
                  setNewSupplierData({
                    ...newSupplierData,
                    email: e.target.value,
                  })
                }
              />
            </div>

            {/* Address */}
            <div>
              <CustomInput
                label="Supplier Address"
                type="text"
                value={newSupplierData.address}
                onChange={(e) =>
                  setNewSupplierData({
                    ...newSupplierData,
                    address: e.target.value,
                  })
                }
              />
            </div>
          </div>

          {/* Error + Actions */}
          <div className="mt-2 w-full flex flex-col">
            {error && (
              <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-2 rounded-lg mb-2 flex items-center space-x-1">
                <X className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <DialogClose asChild>
                <Button
                  variant="outline"
                  onClick={() => {
                    setOpenAddSupplierModal(false);
                    dispatch(setError(null));
                    setNewSupplierData({
                      name: "",
                      phone: "",
                      email: "",
                      company_name: "",
                      address: "",
                    });
                  }}
                >
                  <X className="w-4 h-4" />
                  Cancel
                </Button>
              </DialogClose>

              <Button
                disabled={
                  supplierLoading ||
                  !newSupplierData.name ||
                  !newSupplierData.phone ||
                  !newSupplierData.company_name
                }
                onClick={handleAddSupplier}
                variant="primary"
              >
                <Save className="w-4 h-4" />
                {supplierLoading ? "Saving..." : "Save Supplier"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AddMakeProductStock;
