"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { UserCircle } from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";

// Shared order item type used by both SalesDashboard and this dialog
export interface OrderItem {
  order_id: number;
  order_number: string;
  created_at: string;
  grand_total: number;
  paid_amount: number;
  due_amount: number;
  customer_id: number;
  order: null | {
    status: string;
  };
  // Allow additional fields (e.g. id, sales_person_id, details, etc.)
  [key: string]: any;
}

// Helper to format field names nicely
const formatStatTitle = (key: string) => {
  return key
    .replace("draft", "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

// Format values for "Raw Order Data" tables
const formatFieldValue = (key: string, value: any): string => {
  if (value == null) return "N/A";

  const lowerKey = key.toLowerCase();
  const looksLikeDate =
    lowerKey.endsWith("created_at") ||
    lowerKey.endsWith("updated_at") ||
    lowerKey.includes("date");

  if (looksLikeDate && typeof value === "string") {
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString();
    }
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
};

interface OrderDetailsDialogProps {
  open: boolean;
  order: OrderItem | null;
  onOpenChange: (open: boolean) => void;
}

const OrderDetailsDialog: React.FC<OrderDetailsDialogProps> = ({
  open,
  order,
  onOpenChange,
}) => {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="min-w-[90vw]  max-w-6xl max-h-[90vh] grid grid-rows-[auto,1fr] p-0 overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-amber-50">
          <DialogHeader className="text-left">
            <DialogTitle>Invoice Details</DialogTitle>
            <DialogDescription>
              Order #{order.order_number}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6 space-y-4">
          {/* Basic summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-orange-50/60 rounded-xl p-3">
              <p className="text-xs font-semibold text-gray-500 mb-1">
                Order Info
              </p>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Order ID:</span> {order.order_id}
              </p>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Order No:</span>{" "}
                {order.order_number}
              </p>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Date:</span>{" "}
                {new Date(order.created_at).toLocaleString()}
              </p>
            </div>


            <div className="bg-orange-50/60 rounded-xl p-3">
              <p className="text-xs font-semibold text-gray-500 mb-1">
                Amounts
              </p>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Grand Total:</span>{" "}
                {formatCurrency(order.grand_total)}
              </p>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Paid:</span>{" "}
                {formatCurrency(order.paid_amount)}
              </p>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Due:</span>{" "}
                {formatCurrency(order.due_amount)}
              </p>
            </div>


            <div className="bg-orange-50/60 rounded-xl p-3">
              <p className="text-xs font-semibold text-gray-500 mb-1">
                Customer
              </p>
              <div className="text-sm text-gray-800 flex items-center gap-1">
                <UserCircle className="h-4 w-4 text-orange-500" />
                <div className="flex flex-col">
                  <span className="font-medium">#{order.customer.name}</span>
                  <span className="font-medium">#{order.customer.phone}</span>

                </div>
              </div>
            </div>

          </div>

          {/* Raw Order Data in tabular form */}
          <div className="bg-gray-50 rounded-xl p-3 sm:p-4 space-y-3">
            {/* <p className="text-xs font-semibold text-gray-500">
              Raw Order Data
            </p> */}

            {/* Top-level fields */}
            {/* <div className="overflow-auto border border-gray-200 rounded-lg bg-white">
              <table className="min-w-full text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gray-100 text-gray-700">
                    <th className="px-3 py-2 text-left font-semibold border-b">
                      Field
                    </th>
                    <th className="px-3 py-2 text-left font-semibold border-b">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(order)
                    .filter(
                      ([key]) =>
                        key !== "details" &&
                        key !== "order" &&
                        key !== "id" &&
                        key !== "created_at" &&
                        key !== "updated_at"
                    )
                    .map(([key, value]) => (
                      <tr key={key} className="border-b last:border-b-0">
                        <td className="px-3 py-1.5 text-gray-600 whitespace-nowrap">
                          {formatStatTitle(key)}
                        </td>
                        <td className="px-3 py-1.5 text-gray-800">
                          {formatFieldValue(key, value)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div> */}

            {/* Quotations (draft order details) */}
            {Array.isArray(order.details) && order.details.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">
                  Orders
                </p>
                <div className="overflow-auto border border-gray-200 rounded-lg bg-white">
                  <table className="min-w-full text-[11px] sm:text-xs">
                    <thead>
                      <tr className="bg-gray-100 text-gray-700">
                        <th className="px-2 py-1.5 text-left font-semibold border-b whitespace-nowrap uppercase tracking-wide">
                          Product Name
                        </th>
                        <th className="px-2 py-1.5 text-left font-semibold border-b whitespace-nowrap uppercase tracking-wide">
                          Quantity
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.details.map((detail: any, idx: number) => (
                        <tr key={idx} className="border-b last:border-b-0">
                          <td className="px-2 py-1.5 text-gray-800 whitespace-nowrap">
                            {detail.product?.name ?? "Unnamed product"}
                          </td>
                          <td className="px-2 py-1.5 text-gray-800 whitespace-nowrap">
                            {detail.quantity ?? 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Invoice (final order info inside order.order) */}
            {order.order && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-gray-500">Invoice</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Invoice Info */}
                  <div className="bg-orange-50/60 rounded-xl p-3">
                    <p className="text-xs font-semibold text-gray-500 mb-1">
                      Invoice Info
                    </p>
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Invoice No:</span>{" "}
                      {(order.order as any).order_number ?? "N/A"}
                    </p>
                    <p className="text-sm text-gray-800 capitalize">
                      <span className="font-medium">Status:</span>{" "}
                      {(order.order as any).status ?? "N/A"}
                    </p>
                    <p className="text-sm text-gray-800 capitalize">
                      <span className="font-medium">Payment Status:</span>{" "}
                      {(order.order as any).payment_status ?? "N/A"}
                    </p>
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Date:</span>{" "}
                      {formatFieldValue(
                        "created_at",
                        (order.order as any).created_at
                      )}
                    </p>
                  </div>

                  {/* Invoice Amounts */}
                  <div className="bg-orange-50/60 rounded-xl p-3">
                    <p className="text-xs font-semibold text-gray-500 mb-1">
                      Invoice Amounts
                    </p>
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Grand Total:</span>{" "}
                      {formatCurrency(
                        Number((order.order as any).grand_total ?? 0)
                      )}
                    </p>
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Paid:</span>{" "}
                      {formatCurrency(
                        Number((order.order as any).paid_amount ?? 0)
                      )}
                    </p>
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">Due:</span>{" "}
                      {formatCurrency(
                        Number((order.order as any).due_amount ?? 0)
                      )}
                    </p>
                  </div>
                </div>

                {/* Invoice Products */}
                {Array.isArray((order.order as any).products) &&
                  (order.order as any).products.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-500">
                        Invoice Products
                      </p>
                      <div className="overflow-auto border border-gray-200 rounded-lg bg-white">
                        <table className="min-w-full text-[11px] sm:text-xs">
                          <thead>
                            <tr className="bg-gray-100 text-gray-700">
                              <th className="px-2 py-1.5 text-left font-semibold border-b whitespace-nowrap uppercase tracking-wide">
                                Product Name
                              </th>
                              <th className="px-2 py-1.5 text-right font-semibold border-b whitespace-nowrap uppercase tracking-wide">
                                Quantity
                              </th>
                              <th className="px-2 py-1.5 text-right font-semibold border-b whitespace-nowrap uppercase tracking-wide">
                                Unit Price
                              </th>
                              <th className="px-2 py-1.5 text-right font-semibold border-b whitespace-nowrap uppercase tracking-wide">
                                Sub Total
                              </th>
                              <th className="px-2 py-1.5 text-right font-semibold border-b whitespace-nowrap uppercase tracking-wide">
                                Grand Total
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {(order.order as any).products.map(
                              (item: any, idx: number) => (
                                <tr
                                  key={idx}
                                  className="border-b last:border-b-0"
                                >
                                  <td className="px-2 py-1.5 text-gray-800 whitespace-nowrap">
                                    {item.product?.name ?? "Unnamed product"}
                                  </td>
                                  <td className="px-2 py-1.5 text-right text-gray-800 whitespace-nowrap">
                                    {item.quantity ?? 0}
                                  </td>
                                  <td className="px-2 py-1.5 text-right text-gray-800 whitespace-nowrap">
                                    {formatCurrency(
                                      Number(item.unite_price ?? 0)
                                    )}
                                  </td>
                                  <td className="px-2 py-1.5 text-right text-gray-800 whitespace-nowrap">
                                    {formatCurrency(
                                      Number(item.sub_total ?? 0)
                                    )}
                                  </td>
                                  <td className="px-2 py-1.5 text-right text-gray-800 whitespace-nowrap">
                                    {formatCurrency(
                                      Number(item.grand_total ?? 0)
                                    )}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
              </div>
            )}

          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailsDialog;


