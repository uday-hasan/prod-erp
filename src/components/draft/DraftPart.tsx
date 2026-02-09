"use client";

import React, { Dispatch, SetStateAction, useState } from "react";
import { DraftItem } from "./Draft";
import { Minus, Plus, X, Download } from "lucide-react";
import SelectEntity from "@/components/invoice/SelectorSheet";
import { useCustomers } from "@/hooks/useCustomers";
import { useStaff } from "@/hooks/human-resource/useStaff";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { DRAFT_ORDER_API } from "@/api/api";
import AddCustomer from "../contacts/AddCustomer";
import CustomInput from "../shared/custom/CustomInput";
import { toYMD } from "@/lib/utils";

export default function DraftInvoicePart({
  draftItems,
  updateQuantity,
  updateItemDiscount,
  updateDiscountType,
  removeItem,
  totals,
  selectedCustomer,
  setSelectedCustomer,
  selectedSalesPerson,
  setSelectedSalesPerson,
  additionalNote,
  setAdditionalNote,
  setDraftItems,
  orderDate,
  setOrderDate,
  draftid,
  loading: parentLoading,
}: {
  draftItems: DraftItem[];
  setDraftItems: Dispatch<SetStateAction<DraftItem[]>>;
  updateQuantity: (productId: number, qty: number) => void;
  updateItemDiscount: (productId: number, discount: number) => void;
  updateDiscountType: (productId: number, newType: "percent" | "fixed") => void;
  removeItem: (uniqueId: string) => void;
  totals: { subtotal: string; discount: string; total: string };
  selectedCustomer: any | null;
  setSelectedCustomer: Dispatch<SetStateAction<any | null>>;
  selectedSalesPerson: any | null;
  setSelectedSalesPerson: Dispatch<SetStateAction<any | null>>;
  additionalNote: string;
  setAdditionalNote: (v: string) => void;
  orderDate: Date;
  setOrderDate: Dispatch<SetStateAction<Date>>;
  draftid: string | null;
  loading: boolean;
}) {
  const { token, user } = useSelector((s: RootState) => s.user);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCustomerSheet, setShowCustomerSheet] = useState(false);
  const [showSalesPersonSheet, setShowSalesPersonSheet] = useState(false);
  const {
    data: customer,
    setData: setCustomer,
    loading: customerLoading,
    filters: customerFilters,
    setFilters: setCustomerFilters,
  } = useCustomers({ hasPermission: true });

  const handleSubmitDraft = async () => {
    if (!selectedCustomer) {
      toast.error("Select a customer before creating order.");
      return;
    }
    if (draftItems.length === 0) {
      toast.error("Add at least one product.");
      return;
    }

    setIsSubmitting(true);
    try {
      const sub_total = draftItems.reduce(
        (s, it) => s + Number(it.subtotal),
        0,
      );

      const totalDiscount = draftItems.reduce(
        (s, it) => s + Number(it.total_discount || 0),
        0,
      );
      const grand_total = sub_total - totalDiscount;

      const payload = {
        sales_person_id: user?.id,
        customer_id: selectedCustomer.id,
        sub_total,
        grand_total,
        order_date: orderDate.toISOString().split("T")[0],
        discount_amount: totalDiscount,
        note:
          additionalNote ||
          `Draft by salesperson: Name: ${user?.name || "N/A"} | Email: ${
            user?.email || "N/A"
          } | Phone: ${user?.phone || "N/A"}`,
        stocks: draftItems.map((it) => ({
          product_id: it.id,
          quantity: it.quantity,
          product_grade: it.product_grade || "",
          discount: it.discount_value,
          discount_type: it.discount_type === "fixed" ? "flat" : "percent",
          total_discount: it.total_discount,
        })),
      };

      const apiUrl = draftid
        ? `${DRAFT_ORDER_API}/${draftid}/items`
        : DRAFT_ORDER_API;

      const res = await fetch(apiUrl, {
        method: draftid ? "POST" : "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok && (json.success ?? true)) {
        Swal.fire({
          icon: "success",
          title: "Order Created",
          text: json.message || "Order order created successfully",
        });
        setSelectedCustomer(null);
        setSelectedSalesPerson(null);
        setAdditionalNote("");
        setDraftItems([]);
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: json.message || "Failed to create Order",
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error while creating Order.");
    } finally {
      setIsSubmitting(false);
      window.dispatchEvent(new Event("refresh-sidebar-counts"));
    }
  };

  return (
    <div className="xl:col-span-3 max-h-[85vh] overflow-y-auto sticky top-0">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-full flex flex-col overflow-hidden">
        {/* header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-orange-500 rounded-xl flex items-center justify-center shadow-sm">
                <svg
                  className="h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M3 3h18v18H3z" fill="currentColor" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Order</h2>
                <p className="text-sm text-gray-600 mt-0.5">
                  {draftItems.length}{" "}
                  {draftItems.length === 1 ? "item" : "items"}
                </p>
              </div>
            </div>

            <div className="flex gap-2 items-center">
              {draftItems.length > 0 && (
                <>
                  <div>
                    <CustomInput
                      value={toYMD(orderDate)}
                      onChange={(e) => setOrderDate(new Date(e.target.value))}
                      type="date"
                    />
                  </div>
                  {selectedCustomer ? (
                    <div
                      onClick={() => setSelectedCustomer(null)}
                      className="cursor-pointer px-4 py-2.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors"
                    >
                      <div className="text-sm text-gray-900">
                        {selectedCustomer.name}
                      </div>
                      {selectedCustomer.phone && (
                        <div className="text-xs text-gray-500">
                          {selectedCustomer.phone}
                        </div>
                      )}
                    </div>
                  ) : (
                    <SelectEntity
                      title="Select Customer"
                      buttonLabel="Add Customer"
                      data={customer!}
                      selected={selectedCustomer}
                      onSelect={(c) => {
                        setSelectedCustomer(c);
                        setShowCustomerSheet(false);
                      }}
                      btnVariant="outline"
                      open={showCustomerSheet}
                      setOpen={setShowCustomerSheet}
                      filters={customerFilters}
                      setFilters={setCustomerFilters}
                      loading={customerLoading}
                      addButton={
                        <AddCustomer
                          setCustomer={setCustomer}
                          setSelectedCustomer={setSelectedCustomer}
                          onlyIcon
                        />
                      }
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* items table */}
        <div className="flex-1 overflow-y-auto px-2 sm:px-4 py-4">
          {draftItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-4">
                <svg
                  className="h-10 w-10 text-orange-400"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M3 3h18v18H3z" fill="currentColor" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-gray-700 mb-2">
                No Items Added
              </h3>
              <p className="text-sm text-gray-500 max-w-xs">
                Click on products to add them to the order
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="min-w-full border-collapse text-sm">
                <thead className="bg-orange-50 text-gray-700 border-b border-gray-200">
                  <tr>
                    <th className="px-2 py-3 text-center font-bold text-xs">
                      {" "}
                    </th>
                    <th className="px-2 py-3 text-left font-bold text-xs">
                      Product
                    </th>
                    <th className="px-2 py-3 text-center font-bold text-xs">
                      Qty
                    </th>
                    <th className="px-2 py-3 text-center font-bold text-xs">
                      Price
                    </th>
                    <th className="px-2 py-3 text-center font-bold text-xs">
                      Disc Value
                    </th>
                    <th className="px-2 py-3 text-center font-bold text-xs">
                      Total
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {draftItems.map((item, index) => (
                    <tr
                      key={item.uniqueId}
                      className={`border-b hover:bg-orange-50/30 transition-colors ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="px-1 py-2 text-center">
                        <button
                          onClick={() => removeItem(item.uniqueId)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </td>

                      <td className="px-2 py-2 font-semibold text-gray-800">
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.sku}</p>
                        </div>
                      </td>

                      <td className="px-2 py-2 text-center">
                        <div className="flex items-center justify-center gap-1 border border-gray-300 rounded-lg overflow-hidden w-fit mx-auto">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="px-2 py-1 hover:bg-gray-100 transition-colors"
                          >
                            <Minus className="h-3 w-3 text-gray-600" />
                          </button>

                          <input
                            type="number"
                            value={item.quantity}
                            min={1}
                            onChange={(e) => {
                              const v = parseInt(e.target.value || "0", 10);
                              if (isNaN(v)) return;
                              updateQuantity(item.id, v <= 0 ? 0 : v);
                            }}
                            className="w-12 text-center text-xs sm:text-sm font-semibold border-x border-gray-300 focus:outline-none"
                          />

                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="px-2 py-1 hover:bg-gray-100 transition-colors"
                          >
                            <Plus className="h-3 w-3 text-gray-600" />
                          </button>
                        </div>
                      </td>

                      <td className="px-2 py-2 text-center text-gray-700 text-xs sm:text-sm font-medium">
                        {formatCurrency(String(item.selling_price))}
                      </td>

                      <td className="px-2 py-2 text-center">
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
                              updateItemDiscount(item.id, discount);
                            }}
                            className="w-16 sm:w-20 px-2 py-1.5 text-xs sm:text-sm text-center border-0 focus:outline-none bg-transparent"
                          />
                          <select
                            value={item.discount_type}
                            onChange={(e) =>
                              updateDiscountType(
                                item.id,
                                e.target.value as "percent" | "fixed",
                              )
                            }
                            className="px-2 py-1.5 text-xs sm:text-sm bg-transparent border-0 border-l border-gray-300 focus:outline-none cursor-pointer"
                          >
                            <option value="percent">%</option>
                            <option value="fixed">৳</option>
                          </select>
                        </div>
                      </td>

                      <td className="px-2 py-2 text-center font-bold text-orange-600 text-xs sm:text-sm">
                        {formatCurrency(String(item.total.toFixed(2)))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* summary & actions */}
        {draftItems.length > 0 && (
          <div className="px-4 sm:p-3 border-t border-gray-200 space-y-2 bg-gray-50">
            <div className="bg-white rounded-xl p-3 border border-gray-200 space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 font-medium">Subtotal:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(totals.subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600 font-medium">Discount:</span>
                <span className="font-semibold text-red-600">
                  -{formatCurrency(totals.discount)}
                </span>
              </div>

              <div className="flex justify-between text-base pt-2.5 border-t border-gray-200">
                <span className="font-bold text-gray-900">Total:</span>
                <span className="font-bold text-orange-600 text-lg">
                  {formatCurrency(totals.total)}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl px-4 py-2 border border-gray-200">
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Note
              </label>
              <textarea
                value={additionalNote}
                onChange={(e) => setAdditionalNote(e.target.value)}
                className="w-full border rounded px-3 py-2"
                rows={3}
              />
            </div>

            <div className="flex flex-col sm:flex-row w-full justify-between gap-3">
              <button
                onClick={() => {
                  /* export logic if needed */
                }}
                className="flex items-center justify-center gap-2 bg-gray-700 text-white px-5 py-3 rounded-xl hover:bg-gray-800 transition-colors text-sm font-bold shadow-sm"
              >
                <Download className="h-4 w-4" /> Export
              </button>

              <div className="flex gap-2">
                <button
                  onClick={handleSubmitDraft}
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none px-6 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors shadow-sm"
                >
                  {isSubmitting ? "Submitting..." : "Create Order"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
