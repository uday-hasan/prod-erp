"use client";

import React, {
  Dispatch,
  SetStateAction,
  useEffect,
  useState,
  useMemo,
} from "react";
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
import { Plus, Save, X, Package, Info } from "lucide-react";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { STOCKS_API } from "@/api/api";
import CustomSelect from "../shared/custom/CustomSelect";
import { useInfiniteProducts } from "@/hooks/useInfiniteProducts";
import { useInfiniteSuppliers } from "@/hooks/useInfiniteSuppliers";
import { IStock } from "@/hooks/inventory/useStokes";
import useCheckPermission from "@/hooks/useCheckPermission";
import { Product } from "@/hooks/inventory/useProducts";
import CustomInput from "../shared/custom/CustomInput";
import { generateInvoiceNumber, toYMD } from "@/lib/utils";

interface Props {
  setStokes: Dispatch<SetStateAction<IStock[] | null>>;
}

const AddStock = ({ setStokes }: Props) => {
  const { checkAccess } = useCheckPermission();
  const productList = checkAccess("product.list");
  const supplierList = checkAccess("supplier.list");
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const { token, error } = useSelector((state: RootState) => state.user);
  const {
    products,
    loading: productLoading,
    hasMore: hasMoreProduct,
    loadMore: loadMoreProduct,
    setSearch: setProductSearch,
  } = useInfiniteProducts({ hasPermission: productList });
  const {
    suppliers,
    loading: suppliersLoading,
    hasMore: hasMoreSuppliers,
    loadMore: loadMoreSuppliers,
    setSearch: setSupplierSearch,
  } = useInfiniteSuppliers({
    hasPermission: supplierList,
    supplier_type: "product",
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);

  const defaultValues = {
    product_id: selectedProduct?.id || 0,
    measurement_unit_id: selectedProduct?.measurementUnit.id || 0,
    category_id: selectedProduct?.category.id || 0,
    color_id: selectedProduct?.color.id || 0,
    supplier_id: 0,
    batch_no: generateInvoiceNumber("batch"),
    invoice_no: "",
    imported_quantity: 0,
    available_quantity: selectedProduct?.stock_available_quantity || 0,
    unit_price: selectedProduct?.purchase_price || 0,
    payable_amount: 0,
    paid_amount: 0,
    due_amount: 0,
    total_price: 0,
    discount: 0,
    tax: 0,
    imported_date: toYMD(new Date()),
    expired_date: "",
    extra_note: "",
  };
  const [editData, setEditData] = useState(defaultValues);

  useEffect(() => {
    setEditData((prev) => ({
      ...prev,
      product_id: selectedProduct?.id || 0,
      measurement_unit_id: selectedProduct?.measurementUnit.id || 0,
      category_id: selectedProduct?.category.id || 0,
      color_id: selectedProduct?.color.id || 0,
      unit_price: selectedProduct?.purchase_price || 0,
    }));
  }, [selectedProduct]);

  // Memoize product options to ensure selected product stays in the list
  const productOptions = useMemo(() => {
    const options = products.map((p) => ({
      label: `${p.name} - ৳${p.purchase_price}`,
      value: String(p.id),
    }));

    // If a product is selected but not in the current list, add it to the beginning
    if (selectedProduct && !products.find((p) => p.id === selectedProduct.id)) {
      options.unshift({
        label: `${selectedProduct.name} - ৳${selectedProduct.purchase_price}`,
        value: String(selectedProduct.id),
      });
    }

    return options;
  }, [products, selectedProduct]);

  // Memoize supplier options to ensure selected supplier stays in the list
  const supplierOptions = useMemo(() => {
    const options = suppliers.map((s) => ({
      label: (s.company_name || "N/A") + " - " + s.name,
      value: String(s.id),
    }));

    // If a supplier is selected but not in the current list, add it to the beginning
    if (
      selectedSupplier &&
      !suppliers.find((s) => s.id === selectedSupplier.id)
    ) {
      options.unshift({
        label:
          (selectedSupplier.company_name || "N/A") +
          " - " +
          selectedSupplier.name,
        value: String(selectedSupplier.id),
      });
    }

    return options;
  }, [suppliers, selectedSupplier]);

  const handleOpenAddModal = () => {
    setOpenAddModal((prev) => !prev);
    dispatch(setError(null));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(editData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });

      const res = await fetch(STOCKS_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await res.json();
      if (result.success) {
        setStokes((prev) => [result.data, ...(prev || [])]);
        setOpenAddModal(false);
        setEditData(defaultValues);
        setSelectedProduct(null);
        setSelectedSupplier(null);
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
    <Dialog
      open={openAddModal}
      onOpenChange={(open) => {
        if (!open) {
          setEditData(defaultValues);
          setSelectedProduct(null);
          setSelectedSupplier(null);
        }
        setOpenAddModal(open);
      }}
    >
      <DialogTrigger asChild>
        <Button onClick={handleOpenAddModal} variant={"primary"}>
          <Plus />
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
              <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-2">
                {/* Product Select */}
                <div className="md:col-span-2">
                  <Label>Product</Label>
                  <CustomSelect
                    className="!py-5"
                    options={productOptions}
                    value={String(editData.product_id)}
                    onChange={(value) => {
                      const product = products.find(
                        (p) => p.id === Number(value),
                      );
                      if (product) {
                        setSelectedProduct(product);
                        setEditData({ ...editData, product_id: Number(value) });
                      }
                    }}
                    placeholder="Search product"
                    onLoadMore={loadMoreProduct}
                    hasMore={hasMoreProduct}
                    loading={productLoading}
                    onSearchChange={setProductSearch}
                    minSearchLength={2}
                  />
                </div>

                {/* Product Info - Redesigned */}
                {selectedProduct && (
                  <Card className="md:col-span-2 border-orange-200 bg-orange-50/50">
                    <CardContent className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                      <div className="flex flex-col">
                        <span className="text-gray-500">
                          Available Quantity
                        </span>
                        <span className="font-semibold text-orange-800">
                          {selectedProduct.stock_available_quantity}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-gray-500">Purchase Price</span>
                        <span className="font-semibold text-orange-800">
                          ৳{selectedProduct.purchase_price}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-gray-500">Category</span>
                        <span className="font-semibold text-orange-800">
                          {selectedProduct.category.name}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-gray-500">Color</span>
                        <span className="font-semibold text-orange-800">
                          {selectedProduct.color.name}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-gray-500">Measurement Unit</span>
                        <span className="font-semibold text-orange-800">
                          {selectedProduct.measurementUnit.name}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Supplier Select */}
                <div>
                  <CustomSelect
                    label="Supplier"
                    options={supplierOptions}
                    onChange={(value) => {
                      const supplier = suppliers.find(
                        (s) => s.id === Number(value),
                      );
                      if (supplier) {
                        setSelectedSupplier(supplier);
                      }
                      setEditData({ ...editData, supplier_id: Number(value) });
                    }}
                    placeholder="Search supplier"
                    value={String(editData.supplier_id)}
                    onLoadMore={loadMoreSuppliers}
                    hasMore={hasMoreSuppliers}
                    loading={suppliersLoading}
                    onSearchChange={setSupplierSearch}
                    minSearchLength={2}
                    className="py-5"
                  />
                </div>
                <div>
                  <CustomInput
                    label="Batch No"
                    value={editData.batch_no}
                    onChange={(e) =>
                      setEditData({ ...editData, batch_no: e.target.value })
                    }
                  />
                </div>

                <div>
                  <CustomInput
                    label="Invoice No"
                    value={editData.invoice_no}
                    onChange={(e) =>
                      setEditData({ ...editData, invoice_no: e.target.value })
                    }
                  />
                </div>

                <div>
                  <CustomInput
                    label="Imported Quantity"
                    // type="number"
                    placeholder="Imported quantity"
                    // value={editData.imported_quantity.toString()}
                    value={
                      editData.imported_quantity === 0
                        ? ""
                        : editData.imported_quantity.toString()
                    }
                    onChange={(e) => {
                      if (isNaN(Number(e.target.value))) {
                        return;
                      }
                      const available_quantity = Number(e.target.value);
                      const total_price =
                        available_quantity * Number(editData.unit_price);
                      const payable_amount =
                        total_price - editData.discount + editData.tax;
                      const due_amount = payable_amount - editData.paid_amount;
                      setEditData({
                        ...editData,
                        imported_quantity: available_quantity,
                        total_price,
                        payable_amount,
                        paid_amount: payable_amount,
                        available_quantity,
                      });
                    }}
                  />
                </div>
                <div>
                  <CustomInput
                    label="Payable Amount"
                    type="number"
                    disabled
                    value={editData.payable_amount.toString()}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        payable_amount: Number(e.target.value),
                      })
                    }
                  />
                </div>
                {/* Due */}
                <div>
                  <CustomInput
                    label="Due Amount"
                    type="number"
                    disabled
                    value={editData.due_amount.toString()}
                    onChange={(e) => {
                      const due_amount = Number(e.target.value);
                      const payable_amount =
                        editData.total_price - editData.discount + editData.tax;
                      const paid_amount = payable_amount - due_amount;

                      setEditData({
                        ...editData,

                        payable_amount,
                        due_amount,
                      });
                    }}
                  />
                </div>

                {/* Paid Amount */}
                <div>
                  <CustomInput
                    label="Paid Amount"
                    disabled
                    type="number"
                    value={editData.paid_amount.toString()}
                    onChange={(e) => {
                      const paid_amount = Number(e.target.value);
                      const due_amount =
                        editData.payable_amount - paid_amount >= 0
                          ? editData.payable_amount - paid_amount
                          : 0;

                      setEditData({
                        ...editData,
                        paid_amount,
                        due_amount,
                      });
                    }}
                  />
                </div>

                <div>
                  <CustomInput
                    label="Total Price"
                    type="number"
                    disabled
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
                  <CustomInput
                    label="Imported Date"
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

                {/* Extra Note */}
                <div className="md:col-span-2">
                  <Label>Extra Note</Label>
                  <Textarea
                    value={editData.extra_note}
                    onChange={(e) =>
                      setEditData({ ...editData, extra_note: e.target.value })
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
                onClick={() => {
                  dispatch(setError(null));
                  setSelectedProduct(null);
                  setSelectedSupplier(null);
                  setEditData(defaultValues);
                }}
                className="border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                <X className="h-4 w-4" /> Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handleSave}
              disabled={
                loading ||
                !editData.product_id ||
                Number(selectedProduct?.purchase_price) < 1 ||
                !editData.supplier_id
              }
              variant={"primary"}
            >
              <Save className="h-4 w-4" />
              {loading ? "Saving..." : "Save Stock"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddStock;
