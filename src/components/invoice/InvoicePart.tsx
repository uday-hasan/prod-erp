import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
import { Product } from "@/hooks/inventory/useProducts";
import {
  Download,
  Loader2,
  Minus,
  Plus,
  Receipt,
  ShoppingCart,
  Target,
  X,
} from "lucide-react";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { ICustomer, useCustomers } from "@/hooks/useCustomers";
import { ORDER_API as CREATE_ORDER_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/fotmatCurrency";
import AdditionalNoteModal from "./AdditionalNoteModal";
import AddAdditionalDiscountModal from "./AdditionalDiscountModal";
import { IStaff, useStaff } from "@/hooks/human-resource/useStaff";
import SelectEntity from "./SelectorSheet";
import { IStock } from "@/hooks/inventory/useStokes";
import { useSearchParams } from "next/navigation";
import AddCustomer from "../contacts/AddCustomer";
import { useRouter } from "next/navigation";
import CustomInput from "../shared/custom/CustomInput";
import { toYMD } from "@/lib/utils";
import SelectInvoiceCustomer from "./SelectInvoiceCustomer";

type ItemTotals = {
  subtotal: number;
  taxAmount: number;
  total: number;
  discountAmount: number;
};

const InvoicePart = ({
  invoiceItems,
  setInvoiceItems,
  setPaidAmount,
  paidAmount,
  setShowPrintPreview,
  totals,
  calculateItemTotals,
  selectedCustomer,
  setSelectedCustomer,
  additionalDiscount,
  setAdditionalDiscount,
  selectedSalesPerson,
  setSelectedSalesPerson,
  vatTaxType,
  setVatTaxType,
  isEditMode = false,
  invoiceId,
  originalInvoiceItems = [],
  originalOrderData,
  refetch,
}: {
  refetch: () => void;
  invoiceItems: InvoiceItem[];
  setInvoiceItems: Dispatch<SetStateAction<InvoiceItem[]>>;
  selectedCustomer: ICustomer | null;
  setSelectedCustomer: Dispatch<SetStateAction<ICustomer | null>>;
  selectedSalesPerson: IStaff | null;
  setSelectedSalesPerson: Dispatch<SetStateAction<IStaff | null>>;
  vatTaxType: "vat" | "tax" | "none";
  setVatTaxType: Dispatch<SetStateAction<"vat" | "tax" | "none">>;
  setShowPrintPreview: Dispatch<SetStateAction<boolean>>;
  totals: any;
  paidAmount: number;
  setPaidAmount: Dispatch<SetStateAction<number>>;
  setAdditionalDiscount: Dispatch<
    SetStateAction<{
      additional_discount_type: "order_percent" | "order_flat" | null;
      additional_discount_value: number;
      applied: boolean;
    }>
  >;
  additionalDiscount: {
    additional_discount_type: "order_percent" | "order_flat" | null;
    additional_discount_value: number;
    applied: boolean;
  };

  calculateItemTotals: (
    product: Product,
    qty: number,
    stock: IStock,
    discount?: number,
  ) => ItemTotals;

  // Edit mode props
  isEditMode?: boolean;
  invoiceId?: string | null;
  originalInvoiceItems?: InvoiceItem[];
  originalOrderData?: any;
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { token } = useSelector((state: RootState) => state.user);
  const [additionalNote, setAdditionalNote] = useState("");
  const [additionalNoteModal, setAdditionalNoteModal] = useState(false);
  const params = useSearchParams();
  const draft_id = params.get("draft_id");
  const [selectedCustomerAddressId, setSelectedCustomerAddressId] = useState<
    number | null
  >(null);
  const [selectedCustomerAddress, setSelectedCustomerAddress] = useState<
    any | null
  >(null);
  const {
    data: customer,
    loading: customerLoading,
    filters: customerFilters,
    setFilters: setCustomerFilters,
    setData: setCustomer,
  } = useCustomers({ hasPermission: true });
  const {
    data: salesPerson,
    loading: salesPersonLoading,
    filters: salesPersonFilters,
    setFilters: setSalesPersonFilters,
  } = useStaff({ hasPermission: true, salesPerson: true });
  const [showCustomerSheet, setShowCustomerSheet] = useState(false);
  const [showSalesPersonSheet, setShowSalesPersonSheet] = useState(false);
  const removeFromInvoice = (productId: string) => {
    setInvoiceItems(invoiceItems.filter((item) => item.uniqueId !== productId));
  };
  const router = useRouter();

  // Set initial order date and note from original order data if in edit mode
  const [orderDate, setOrderDate] = useState<Date>(
    isEditMode && originalOrderData?.order_date
      ? new Date(originalOrderData.order_date)
      : new Date(),
  );
  // Due pay date (optional)
  const [duePayDate, setDuePayDate] = useState<Date | null>(
    isEditMode && originalOrderData?.due_pay_date
      ? new Date(originalOrderData.due_pay_date)
      : null,
  );

  useEffect(() => {
    if (isEditMode && originalOrderData?.note) {
      setAdditionalNote(originalOrderData.note);
    }
  }, [isEditMode, originalOrderData]);
  useEffect(() => {
    if (isEditMode) {
      if (originalOrderData?.due_pay_date) {
        setDuePayDate(new Date(originalOrderData.due_pay_date));
      } else {
        setDuePayDate(null);
      }
    }
  }, [isEditMode, originalOrderData]);

  const handleDuePayDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) {
      setDuePayDate(null);
    } else {
      setDuePayDate(new Date(val));
    }
  };
  const updateQuantity = (
    productId: number,
    newQuantity: number,
    stock: IStock,
  ) => {
    if (newQuantity <= 0) return removeFromInvoice(`${productId}-${stock.id}`);

    const updatedItems = invoiceItems.map((item) => {
      if (item.uniqueId === `${productId}-${stock.id}`) {
        const { subtotal, taxAmount, total } = calculateItemTotals(
          item,
          newQuantity,
          stock,
          item.itemDiscount,
        );

        return { ...item, quantity: newQuantity, subtotal, taxAmount, total };
      }

      return item;
    });

    setInvoiceItems(updatedItems);
  };

  const updateDiscountType = (
    productId: number,
    newType: "percent" | "fixed",
    stock: IStock,
  ) => {
    setInvoiceItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === `${productId}-${stock.id}`) {
          const updatedItem = { ...item, discount_type: newType };
          const { subtotal, discountAmount, taxAmount, total } =
            calculateItemTotals(
              updatedItem,
              updatedItem.quantity,
              stock,
              updatedItem.itemDiscount,
            );
          return { ...updatedItem, subtotal, discountAmount, taxAmount, total };
        }
        return item;
      }),
    );
  };

  const updateItemDiscount = (
    productId: number,
    discount: number,
    stock: IStock,
  ) => {
    setInvoiceItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === `${productId}-${stock.id}`) {
          const updatedItem = {
            ...item,
            discount_value: discount.toString(),
            itemDiscount: discount,
          };
          const { subtotal, discountAmount, taxAmount, total } =
            calculateItemTotals(
              updatedItem,
              updatedItem.quantity,
              stock,
              discount,
            );
          return { ...updatedItem, subtotal, discountAmount, taxAmount, total };
        }
        return item;
      }),
    );
  };

  const updateItemTax = (productId: number, tax: number, stock: IStock) => {
    setInvoiceItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === `${productId}-${stock.id}`) {
          const updatedItem = {
            ...item,
            tax_percent: tax.toString(),
          };
          const { subtotal, taxAmount, total } = calculateItemTotals(
            updatedItem,
            updatedItem.quantity,
            stock,
            updatedItem.itemDiscount,
          );
          return { ...updatedItem, subtotal, taxAmount, total };
        }
        return item;
      }),
    );
  };

  const handlePaidAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;

    if (inputValue === "") {
      setPaidAmount(0);
      return;
    }

    let numericValue = Number(inputValue);

    if (isNaN(numericValue)) {
      return;
    }

    const totalAmount = Number(totals.total);

    if (numericValue < 0) numericValue = 0;
    if (numericValue > totalAmount) numericValue = totalAmount;

    setPaidAmount(numericValue);
  };

  const submitInvoice = async () => {
    if (invoiceItems.length === 0) {
      alert("Please add items before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const totalDiscount = invoiceItems.reduce(
        (sum, item) => sum + (item.itemDiscount || 0),
        0,
      );

      // First, map the stocks to ensure we have the exact values used for individual items
      const mappedStocks = invoiceItems.map((item) => {
        const unitPrice = Number(item.selling_price) || 0;
        const qty = item.quantity;
        const subtotal = unitPrice * qty;
        const totalDiscount =
          item.discount_type === "percent"
            ? (subtotal * Number(item.discount_value)) / 100
            : Number(item.discount_value) * qty;

        // Calculate VAT based on global vatTaxType
        let totalVat = 0;
        if (vatTaxType !== "none") {
          totalVat = subtotal * (Number(item.tax_percent) / 100);
        }

        return {
          product_id: item.id,
          stock_id: item.stock_id,
          quantity: item.quantity,
          purchase_price: Number(item.selected_stock.purchase_price),
          unite_price: unitPrice,
          sub_total: subtotal,
          discount: Number(item.discount_value),
          discount_type: item.discount_type === "fixed" ? "flat" : "percent",
          total_discount: totalDiscount,
          vat: vatTaxType === "none" ? 0 : Number(item.taxAmount),
          total_vat: totalVat,
          grand_total: Number(item.total.toFixed(2)),
          product_grade: item.product_grade,
          vat_tax_type: vatTaxType,
        };
      });

      // Calculate grand total from the mapped stocks to ensure it matches exactly
      const stocksGrandTotal = mappedStocks.reduce(
        (sum, stock) => sum + stock.grand_total,
        0,
      );

      // Calculate total VAT from mapped stocks
      const stocksTotalVat = mappedStocks.reduce(
        (sum, stock) => sum + stock.total_vat,
        0,
      );

      // Prepare base invoice data
      const baseInvoiceData = {
        sub_total: Number(totals.subtotal),
        order_date: toYMD(orderDate),
        due_pay_date: duePayDate ? toYMD(duePayDate) : null,
        grand_total: Number(totals.total),
        vat_amount: Number(stocksTotalVat),
        vat_tax_type: vatTaxType,
        discount_amount:
          Number(totals.discount) +
          (additionalDiscount.applied
            ? Number(totals.additionalDiscountValue)
            : 0),
        discount_type: additionalDiscount.additional_discount_type ?? null,
        extra_discount: totals.additionalDiscountValue || 0,
        payable_amount: Number(totals.total),
        paid_amount: Number(totals.paid),
        due_amount: Number(totals.due || 0),
        note: additionalNote,
        stocks: mappedStocks,
      };

      let response;
      let endpoint;

      if (isEditMode && invoiceId) {
        // UPDATE MODE: Detect removed items
        const currentStockIds = new Set(
          invoiceItems.map((item) => item.stock_id),
        );
        const removedStockIds = originalInvoiceItems
          .filter((originalItem) => !currentStockIds.has(originalItem.stock_id))
          .map((originalItem) => originalItem.stock_id);

        const updateData = {
          ...baseInvoiceData,
          remove: removedStockIds,
        };

        endpoint = `${CREATE_ORDER_API}/update/${invoiceId}`;
        response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updateData),
        });
      } else {
        // CREATE MODE
        const invoiceData = {
          ...baseInvoiceData,
          customer_id: selectedCustomer?.id,
          customer_addresses_id: selectedCustomerAddressId,
          payment_method: null,
          sales_person_id: selectedSalesPerson ? selectedSalesPerson.id : null,
          billing: {
            name: selectedCustomerAddress
              ? selectedCustomerAddress.name
              : selectedCustomer?.name,
            email: selectedCustomer?.email,
            phone: selectedCustomerAddress
              ? selectedCustomerAddress.phone
              : selectedCustomer?.phone,
            billing_number: `BILL-${new Date().getFullYear()}-${Math.floor(
              Math.random() * 1000,
            )
              .toString()
              .padStart(3, "0")}`,
            address: selectedCustomerAddress
              ? selectedCustomerAddress.address
              : selectedCustomer?.address,
          },
        };

        endpoint = CREATE_ORDER_API;
        response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(
            draft_id
              ? { ...invoiceData, draft_order_id: draft_id }
              : invoiceData,
          ),
        });
      }

      const result = await response.json();
      if (result.success) {
        Swal.fire({
          icon: "success",
          title: isEditMode ? "Invoice Updated" : "Invoice Submitted",
          text:
            result.message ||
            `Your invoice has been successfully ${
              isEditMode ? "updated" : "submitted"
            }!`,
        });
        setInvoiceItems([]);
        setPaidAmount(0);
        setSelectedCustomer(null);
        setSelectedSalesPerson(null);
        if (isEditMode) {
          router.push("/invoice/list/" + invoiceId);
        } else {
          router.push("/invoice/list");
        }
        window.dispatchEvent(new Event("refresh-sidebar-counts"));
      } else {
        window.dispatchEvent(new Event("refresh-sidebar-counts"));

        refetch();
        Swal.fire({
          icon: "error",
          title: isEditMode
            ? "Invoice Update Failed"
            : "Invoice Submission Failed",
          text:
            result.message ||
            `Invoice ${isEditMode ? "update" : "submission"} failed!`,
        });
      }
    } catch (err) {
      console.error(err);
      toast.error(
        `Error ${isEditMode ? "updating" : "submitting"} invoice. Try again.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="xl:col-span-3 max-h-[85vh] overflow-y-auto sticky top-0">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-orange-500 rounded-xl flex items-center justify-center shadow-sm">
                <ShoppingCart className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Invoice</h2>
                <p className="text-sm text-gray-600 mt-0.5">
                  {invoiceItems.length}{" "}
                  {invoiceItems.length === 1 ? "item" : "items"}
                </p>
              </div>
            </div>
            <div className="flex gap-2 items-center">
              {invoiceItems.length > 0 && !isEditMode && (
                <div>
                  <CustomInput
                    value={toYMD(orderDate)}
                    onChange={(e) => setOrderDate(new Date(e.target.value))}
                    type="date"
                  />
                </div>
              )}
              {invoiceItems.length > 0 && (
                <div className="flex items-center gap-3">
                  {selectedSalesPerson ? (
                    <div
                      onClick={() => {
                        setSelectedSalesPerson(null);
                        setShowSalesPersonSheet(true);
                      }}
                      className="cursor-pointer px-4 py-2.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-medium text-gray-500">
                            #Salesman
                          </span>
                        </div>
                        <p className="font-medium text-gray-900 text-sm truncate">
                          {selectedSalesPerson.name}
                        </p>
                        {selectedSalesPerson.phone && (
                          <p className="text-xs text-gray-500 truncate">
                            {selectedSalesPerson.phone}
                          </p>
                        )}
                      </div>
                      <div className="ml-3 text-gray-400 group-hover:text-gray-600 transition-colors">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </div>
                    </div>
                  ) : (
                    <SelectEntity
                      title="Select salesPerson"
                      buttonLabel="Add salesPerson"
                      data={salesPerson!}
                      selected={selectedSalesPerson}
                      onSelect={(c) => {
                        setSelectedSalesPerson(c);
                        setShowSalesPersonSheet(false);
                      }}
                      btnVariant="primary"
                      open={showSalesPersonSheet}
                      setOpen={setShowSalesPersonSheet}
                      filters={salesPersonFilters}
                      setFilters={setSalesPersonFilters}
                      loading={salesPersonLoading}
                    />
                  )}
                </div>
              )}
              {invoiceItems.length > 0 && (
                <div className="flex items-center gap-3">
                  {selectedCustomer ? (
                    <div
                      onClick={() => {
                        setSelectedCustomer(null);
                        setSelectedCustomerAddressId(null);
                        setSelectedCustomerAddress(null);
                        setShowCustomerSheet(true);
                      }}
                      className="cursor-pointer px-4 py-2.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-medium text-gray-500">
                            #Customer
                          </span>
                        </div>
                        {selectedCustomer.company_name && (
                          <p className="font-medium text-gray-900 text-sm truncate">
                            {selectedCustomer.company_name}
                          </p>
                        )}
                        <p className="font-medium text-gray-900 text-sm truncate">
                          {selectedCustomerAddress
                            ? selectedCustomerAddress.name
                            : selectedCustomer.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {selectedCustomerAddress
                            ? selectedCustomerAddress.phone
                            : selectedCustomer.phone}
                        </p>
                      </div>
                      <div className="ml-3 text-gray-400 group-hover:text-gray-600 transition-colors">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </div>
                    </div>
                  ) : (
                    <SelectInvoiceCustomer
                      customers={customer || []}
                      selectedCustomer={selectedCustomer}
                      onSelect={(data) => {
                        setSelectedCustomer(data.customer);
                        setSelectedCustomerAddressId(data.selectedAddressId);
                        setSelectedCustomerAddress(data.selectedAddress);
                      }}
                      loading={customerLoading}
                      searchQuery={customerFilters.name}
                      onSearchChange={(query) =>
                        setCustomerFilters({
                          ...customerFilters,
                          name: query,
                        })
                      }
                      addButton={
                        <AddCustomer
                          setCustomer={setCustomer}
                          setSelectedCustomer={setSelectedCustomer}
                          onlyIcon
                        />
                      }
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Invoice Items */}
        <div className="flex-1 overflow-y-auto px-2 sm:px-4 py-4">
          {invoiceItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-4">
                <ShoppingCart className="h-10 w-10 text-orange-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-700 mb-2">
                No Items Added
              </h3>
              <p className="text-sm text-gray-500 max-w-xs">
                Click on products to add them to the invoice
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="min-w-full border-collapse text-sm">
                <thead className="bg-orange-50 text-gray-700 border-b border-gray-200">
                  <tr>
                    <th className="px-2 sm:px-3 py-3 text-center font-bold text-xs sm:text-sm"></th>
                    <th className="px-2 sm:px-3 py-3 text-left font-bold text-xs sm:text-sm">
                      Product
                    </th>
                    <th className="px-2 sm:px-3 py-3 text-center font-bold text-xs sm:text-sm">
                      Qty
                    </th>
                    <th className="px-2 sm:px-3 py-3 text-center font-bold text-xs sm:text-sm">
                      Price
                    </th>
                    {/* <th className="px-2 sm:px-3 py-3 text-center font-bold text-xs sm:text-sm">
                      Disc Type
                    </th> */}
                    <th className="px-2 sm:px-3 py-3 text-center font-bold text-xs sm:text-sm">
                      Disc Value
                    </th>
                    <th className="px-2 sm:px-3 py-3 text-center font-bold text-xs sm:text-sm">
                      <div className="flex items-center justify-center gap-2">
                        <span>Tax Type:</span>
                        <select
                          value={vatTaxType}
                          onChange={(e) =>
                            setVatTaxType(
                              e.target.value as "vat" | "tax" | "none",
                            )
                          }
                          className="px-2 py-1 text-xs font-semibold bg-orange-100 border border-orange-300 rounded cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="vat">VAT</option>
                          <option value="tax">Tax</option>
                          <option value="none">None</option>
                        </select>
                      </div>
                    </th>
                    <th className="px-2 sm:px-3 py-3 text-center font-bold text-xs sm:text-sm">
                      Total
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {invoiceItems.map((item, index) => (
                    <tr
                      key={item.uniqueId}
                      className={`border-b hover:bg-orange-50/30 transition-colors ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="px-1 sm:px-2 py-2 text-center">
                        <button
                          onClick={() => removeFromInvoice(item.uniqueId)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </td>
                      {/* <td className="px-2 sm:px-3 py-2 font-semibold text-gray-800 capitalize text-xs sm:text-sm">
                        {item.name}
                      </td> */}
                      <td className="px-2 sm:px-3 py-2 font-semibold text-gray-800 capitalize text-xs sm:text-sm">
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-xs text-gray-600">
                            {item.stock_batch}
                          </p>
                          <p className="text-xs text-gray-500">{item.sku}</p>
                        </div>
                      </td>

                      <td className="px-2 sm:px-3 py-2 text-center">
                        <div className="flex items-center justify-center gap-1 border border-gray-300 rounded-lg overflow-hidden w-fit mx-auto">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity - 1,
                                item.selected_stock,
                              )
                            }
                            className="px-2 py-1 hover:bg-gray-100 transition-colors"
                          >
                            <Minus className="h-3 w-3 text-gray-600" />
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            min={1}
                            max={item.selected_stock.available_quantity}
                            onChange={(e) => {
                              if (
                                parseInt(e.target.value) >
                                item.selected_stock.available_quantity
                              ) {
                                e.target.value =
                                  item.selected_stock.available_quantity.toString();
                              }
                              updateQuantity(
                                item.id,
                                parseInt(e.target.value) || 1,
                                item.selected_stock,
                              );
                            }}
                            className="w-10 sm:w-12 text-center text-xs sm:text-sm font-semibold border-x border-gray-300 focus:outline-none"
                          />
                          <button
                            disabled={
                              item.selected_stock.available_quantity ===
                              item.quantity
                            }
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity + 1,
                                item.selected_stock,
                              )
                            }
                            className="px-2 py-1 hover:bg-gray-100 transition-colors disabled:cursor-not-allowed"
                          >
                            <Plus className="h-3 w-3 text-gray-600" />
                          </button>
                        </div>
                        <div className="text-xs text-orange-600 font-semibold">
                          Max: {item.selected_stock.available_quantity}
                        </div>
                      </td>

                      <td className="px-2 sm:px-3 py-2 text-center text-gray-700 text-xs sm:text-sm font-medium">
                        {formatCurrency(item.selling_price.toString())}
                        {/* {formatCurrency(
                          item.selected_stock.unit_price.toString()
                        )} */}
                      </td>

                      <td className="px-2 sm:px-3 py-2 text-center">
                        <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-orange-500 bg-white">
                          <input
                            type="number"
                            value={item.discount_value || 0}
                            min={0}
                            step="0.01"
                            placeholder="0"
                            onChange={(e) => {
                              const val = e.target.value;
                              const num = parseFloat(val);
                              const discount = isNaN(num) ? 0 : num;
                              updateItemDiscount(
                                item.id,
                                discount,
                                item.selected_stock,
                              );
                            }}
                            className="w-16 sm:w-20 px-2 py-1.5 text-xs sm:text-sm text-center border-0 focus:outline-none bg-transparent"
                          />
                          <select
                            value={item.discount_type}
                            onChange={(e) =>
                              updateDiscountType(
                                item.id,
                                e.target.value as "percent" | "fixed",
                                item.selected_stock,
                              )
                            }
                            className="px-2 py-1.5 text-xs sm:text-sm bg-transparent border-0 border-l border-gray-300 focus:outline-none cursor-pointer"
                          >
                            <option value="percent">%</option>
                            <option value="fixed">৳</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-2 sm:px-3 py-2 text-center">
                        {vatTaxType === "none" ? (
                          <span className="inline-flex items-center rounded-md bg-gray-100 text-gray-600 px-3 py-1 text-xs sm:text-sm font-medium">
                            N/A
                          </span>
                        ) : (
                          <div className="flex items-center justify-center space-x-2">
                            <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                              <input
                                type="number"
                                value={item.tax_percent ?? ""}
                                min={0}
                                step="0.1"
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const num = parseFloat(val);
                                  const tax = isNaN(num) ? 0 : num;
                                  updateItemTax(
                                    item.id,
                                    tax,
                                    item.selected_stock,
                                  );
                                }}
                                className="w-16 sm:w-20 px-2 py-1.5 text-xs sm:text-sm text-center border-0 focus:outline-none bg-transparent"
                              />
                              <div className="px-2 py-1.5 text-xs sm:text-sm border-l border-gray-300 bg-gray-50">
                                %
                              </div>
                            </div>
                            <span className="rounded-md bg-orange-50 text-orange-700 px-2 py-1 text-xs font-semibold">
                              {formatCurrency(item.taxAmount.toFixed(2))}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="px-2 sm:px-3 py-2 text-center font-bold text-orange-600 text-xs sm:text-sm">
                        {formatCurrency(item.total.toFixed(2))}
                        <span className="text-[10px] ml-1 text-gray-500">
                          {item.tax_type === "inclusive" ? "(Inc)" : "(Exc)"}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {invoiceItems.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="text-center text-gray-500 py-8 text-sm italic"
                      >
                        No items added yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary and Actions */}
        {invoiceItems.length > 0 && (
          <div className="px-4 sm:p-3  border-t border-gray-200 space-y-2 bg-gray-50">
            {/* Totals */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 font-medium">Subtotal:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 font-medium">Tax:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(totals.tax)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 font-medium">Discount:</span>
                <span className="font-semibold text-red-600">
                  -{formatCurrency(totals.discount)}
                </span>
              </div>

              {Number(totals.due) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 font-medium">Due Amount:</span>
                  <span className="font-semibold text-red-600">
                    {formatCurrency(totals.due)}
                  </span>
                </div>
              )}
              {additionalDiscount.applied ? (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 font-medium">
                    Additional Discount:{" "}
                    <span
                      className="text-blue-400 cursor-pointer"
                      onClick={() => {
                        setAdditionalDiscount({
                          additional_discount_type: null,
                          additional_discount_value: 0,
                          applied: false,
                        });
                      }}
                    >
                      Click to remove
                    </span>
                  </span>
                  <span className="font-semibold text-red-600">
                    -{formatCurrency(String(totals.additionalDiscountValue))}
                  </span>
                </div>
              ) : (
                <div className="flex justify-between text-base">
                  {/* <span className="font-bold text-gray-900"></span> */}
                  <span className="text-orange-600 text-sm underline cursor-pointer">
                    <AddAdditionalDiscountModal
                      additionalDiscount={additionalDiscount}
                      setAdditionalDiscount={setAdditionalDiscount}
                    />
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base pt-2.5 border-t border-gray-200">
                <span className="font-bold text-gray-900">Total:</span>
                <span className="font-bold text-orange-600 text-lg">
                  {formatCurrency(totals.total)}
                </span>
              </div>
            </div>

            {/* Paid Amount Input */}
            <div
              className={`flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 bg-white rounded-xl px-4 py-2 border border-gray-200 ${
                isEditMode ? "hidden" : ""
              }`}
            >
              <label className="block text-sm font-bold text-gray-700">
                Paid Amount:
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  ৳
                </span>
                <CustomInput
                  type="number"
                  value={paidAmount === 0 ? "" : paidAmount.toString()}
                  onChange={handlePaidAmountChange}
                  className={`w-full sm:w-[250px] pl-7 pr-4 py-1 border border-gray-300 rounded-lg text-base font-semibold text-right focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent placeholder:text-sm`}
                  placeholder="Enter paid amount"
                  // max={totals.total}
                  // step="50"
                />
              </div>
            </div>

            {/* Due Pay Date */}
            {!isEditMode && (
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 bg-white rounded-xl px-4 py-2 border border-gray-200">
                <label className="block text-sm font-bold text-gray-700">
                  Due Pay Date:
                </label>
                <div className="flex items-center gap-2">
                  <CustomInput
                    type="date"
                    value={duePayDate ? toYMD(duePayDate) : ""}
                    onChange={handleDuePayDateChange}
                    className={`w-full sm:w-[250px] px-3 pr-4 py-1 border border-gray-300 rounded-lg text-base font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent placeholder:text-sm`}
                    placeholder="Select due pay date"
                  />
                  {duePayDate && (
                    <button
                      onClick={() => setDuePayDate(null)}
                      className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-100 text-gray-700"
                      title="Clear due pay date"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Due Amount */}

            <div className="flex flex-col sm:flex-row w-full justify-end gap-3">
              {/* {invoiceItems.length > 0 && (
                <button
                  onClick={handlePrint}
                  className="flex items-center justify-center gap-2 bg-gray-700 text-white px-5 py-3 rounded-xl hover:bg-gray-800 transition-colors text-sm font-bold shadow-sm"
                >
                  <Download className="h-4 w-4" /> Export
                </button>
              )} */}
              <div className="flex gap-2">
                <button
                  onClick={() => setAdditionalNoteModal(true)}
                  className="flex-1 sm:flex-none px-6 text-orange-500 py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors border border-orange-500"
                >
                  <Plus className="h-5 w-5" /> Additional Note
                </button>
                <button
                  onClick={submitInvoice}
                  disabled={
                    isSubmitting ||
                    selectedCustomer === null ||
                    invoiceItems.length < 1 ||
                    selectedSalesPerson === null
                  }
                  className="flex-1 sm:flex-none px-6 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors shadow-sm"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      <Receipt className="h-5 w-5" /> Submit Invoice
                    </>
                  )}
                </button>
                {additionalNoteModal && (
                  <AdditionalNoteModal
                    note={additionalNote}
                    setNote={setAdditionalNote}
                    open={additionalNoteModal}
                    setOpen={setAdditionalNoteModal}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoicePart;
