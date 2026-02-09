"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  SquarePen,
  Receipt,
  FileText,
  LayoutDashboard,
  DollarSign,
  AlertCircle,
  TrendingUp,
  UserCircle,
} from "lucide-react";
import StatCard from "./StatCard";
import SalesTargetTracker from "./SalesProgress";
import { formatCurrency } from "@/lib/fotmatCurrency";
import OrderDetailsDialog, { OrderItem } from "./OrderDetailsDialog";
import useCheckPermission from "@/hooks/useCheckPermission";

// Local copies of the types used in the dashboard page
interface SalesStats {
  total_draft_order: number;
  total_draft_product: number;
  total_draft_amount: number;
  total_invoice: number;
  total_invoice_amount: number;
  total_invoice_due: number;
  total_invoice_refund: number;
  total_sold_product: number;
  // total_due_count: number;
}

export type SalesDashboardProps = {
  user: { name?: string | null; user_type?: "sales" | "staff" | "admin" | string } | null;
  salesStats: SalesStats | null;
  salesInvoiceList: OrderItem[];
  salesOrderList: OrderItem[];
  statLoading: boolean;
};

// Helpers copied from page.tsx for consistent titles/icons
const formatStatTitle = (key: string) => {
  // Base label: remove "draft", convert snake_case to words, capitalize
  let label = key
    .replace("draft", "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  // Remove trailing "Count" from titles like "Total Due Count" -> "Total Due"
  label = label.replace(/\bCount\b/gi, "").replace(/\s+/g, " ").trim();

  return label;
};

const getIconForKey = (key: string) => {
  // Icons inherit white color from StatCard container (`text-white`)
  if (
    key.includes("amount") ||
    key.includes("profit") ||
    key.includes("expense")
  )
    return <DollarSign className="w-5 h-5" />;
  if (key.includes("count") || key.includes("product"))
    return <LayoutDashboard className="w-5 h-5" />;
  if (key.includes("refund")) return <AlertCircle className="w-5 h-5" />;
  return <TrendingUp className="w-5 h-5" />;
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

const SalesDashboard: React.FC<SalesDashboardProps> = ({
  user,
  salesStats,
  salesInvoiceList,
  salesOrderList,
  statLoading,
}) => {
  const router = useRouter();
  const [showDialog, setShowDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  const handleViewOrder = (order: OrderItem) => {
    setSelectedOrder(order);
    setShowDialog(true);
  };
  const { checkAccess } = useCheckPermission()
  const userType = user?.user_type;
  const isSales = userType === "sales";
  const isStaff = userType === "staff";
  const isAdmin = userType === "admin";
  const invoicePermission = checkAccess("order.list") && checkAccess("order.view");
  return (
    <>
      {/* Quick Links + Sales Target header row */}
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
        {/* Quick Links Section */}
        <div className="rounded-2xl border border-orange-100 bg-white/70 p-4 lg:col-span-2 col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              Quick Links
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* My Orders - visible for sales & admin (not staff) */}
            {!isStaff && (
              <button
                onClick={() => router.push("/draft")}
                className="group rounded-lg overflow-hidden w-full text-left hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col items-center justify-center p-3 h-24 sm:h-28 text-white bg-gradient-to-br from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-600 transition-all">
                  <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="mt-2 text-xs font-medium text-center">
                    My Orders
                  </span>
                </div>
              </button>
            )}

            {/* Make Order - visible for sales & admin (not staff) */}
            {!isStaff && (
              <button
                onClick={() => router.push("/draft/make")}
                className="group rounded-lg overflow-hidden w-full text-left hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col items-center justify-center p-3 h-24 sm:h-28 text-white bg-gradient-to-br from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 transition-all">
                  <SquarePen className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="mt-2 text-xs font-medium text-center">
                    Make Order
                  </span>
                </div>
              </button>
            )}

            {/* Salary Info - visible for sales & staff (not admin) */}
            {(isSales || isStaff) && (
              <button
                onClick={() => router.push("/human-resource/salary-info")}
                className="group rounded-lg overflow-hidden w-full text-left hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col items-center justify-center p-3 h-24 sm:h-28 text-white bg-gradient-to-br from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 transition-all">
                  <UserCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="mt-2 text-xs font-medium text-center">
                    Salary Info
                  </span>
                </div>
              </button>
            )}
            {(isSales && invoicePermission) && (
              <button
                onClick={() => router.push("/invoice/list")}
                className="group rounded-lg overflow-hidden w-full text-left hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col items-center justify-center p-3 h-24 sm:h-28 text-white bg-gradient-to-br from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 transition-all">
                  <Receipt className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="mt-2 text-xs font-medium text-center">
                    Invoice
                  </span>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Sales Target Tracker Section on the right side */}
        {isSales && <div className="bg-white rounded-2xl p-4 shadow-sm lg:col-span-4 col-span-1">
          <SalesTargetTracker />
        </div>}
      </div>

      {/* Sales Stat Cards */}
      {!statLoading && salesStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {Object.entries(salesStats)
            .filter(([key]) => key !== "total_due_count")
            .map(([key, value]) => (
              <StatCard
                key={key}
                icon={getIconForKey(key)}
                title={formatStatTitle(key)}
                quantity={value}
                href={key === "total_draft_order" ? "/draft" : "/"}
              />
            ))}
        </div>
      )}

      {/* Sales Order List (invoice table commented out as requested) */}
      {!statLoading && isSales && (
        <div className="mt-6">
          {/* Draft Orders Table */}
          <div className="bg-white border border-orange-100 rounded-lg p-3 sm:p-6">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Orders
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  {user?.name}'s All Order List
                </p>
              </div>
            </div>
            {salesOrderList.length > 0 ? (
              <div className="overflow-x-auto -mx-3 sm:mx-0">
                <table className="w-full border-collapse text-xs sm:text-sm min-w-[640px]">
                  <thead>
                    <tr className="bg-orange-50 text-gray-700">
                      <th className="p-2 sm:p-3 border-b text-left whitespace-nowrap uppercase text-[11px] sm:text-xs tracking-wide">
                        Date
                      </th>
                      <th className="p-2 sm:p-3 border-b text-left whitespace-nowrap uppercase text-[11px] sm:text-xs tracking-wide">
                        Customer
                      </th>
                      <th className="p-2 sm:p-3 border-b text-left whitespace-nowrap uppercase text-[11px] sm:text-xs tracking-wide">
                        Order Details
                      </th>
                      <th className="p-2 sm:p-3 border-b text-left whitespace-nowrap uppercase text-[11px] sm:text-xs tracking-wide">
                        Invoice Status
                      </th>
                      <th className="p-2 sm:p-3 border-b text-center whitespace-nowrap uppercase text-[11px] sm:text-xs tracking-wide">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesOrderList.map((order: OrderItem, index: number) => (
                      <tr
                        key={index}
                        className="border-b hover:bg-orange-50/60 transition"
                      >
                        {/* Date */}
                        <td className="p-2 sm:p-3 text-gray-700 whitespace-nowrap">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>

                        {/* Customer */}
                        <td className="p-2 sm:p-3 text-gray-700">
                          <div className="flex items-center gap-1">
                            <UserCircle className="h-3 w-3 sm:h-4 sm:w-4 text-orange-500" />
                            <div className="flex flex-col gap-2">
                              <span className="text-xs sm:text-sm">
                                {order.customer.name}
                              </span>
                              <span className="text-xs sm:text-sm">
                                {order.customer.phone}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Order Details */}
                        <td className="p-2 sm:p-3 text-gray-800">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs sm:text-sm text-gray-600">
                              Order No: {order.order_number}
                            </span>
                            <span className="text-xs sm:text-sm text-gray-700">
                              Total: {formatCurrency(order.grand_total)}
                            </span>
                          </div>
                        </td>

                        {/* Invoice Status */}
                        <td className="p-2 sm:p-3 text-gray-700 capitalize">
                          {order.order === null ? (
                            <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                              N/A
                            </span>
                          ) : (
                            <span
                              className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${order.order.status === "confirmed"
                                ? "bg-green-100 text-green-800"
                                : order.order.status === "processing"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-gray-100 text-gray-800"
                                }`}
                            >
                              {order.order.status}
                            </span>
                          )}
                        </td>

                        {/* Action */}
                        <td className="p-2 sm:p-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleViewOrder(order)}
                            className="inline-flex items-center justify-center rounded-full border border-orange-200 px-3 py-1 text-xs font-medium text-orange-700 hover:bg-orange-50 transition"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm sm:text-base">No Orders Found</p>
              </div>
            )}
          </div>

          {/*
          =======================
          Invoices Table (disabled)
          =======================

          <div className="bg-white border border-orange-100 rounded-lg p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Invoices
                </h2>
                <p className="text-sm text-gray-500">
                  {user?.name}'s Invoice List
                </p>
              </div>
            </div>
            {salesInvoiceList.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-orange-50 text-gray-700">
                      <th className="p-3 border-b text-left">Invoice #</th>
                      <th className="p-3 border-b text-left">Date</th>
                      <th className="p-3 border-b text-right">Grand Total</th>
                      <th className="p-3 border-b text-right">Paid</th>
                      <th className="p-3 border-b text-right">Due</th>
                      <th className="p-3 border-b text-center">Customer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesInvoiceList.map((order) => (
                      <tr
                        key={order.order_id}
                        className="border-b hover:bg-orange-50/60 transition"
                      >
                        <td className="font-medium text-gray-900 p-3">
                          {order.order_number}
                        </td>
                        <td className="p-3 text-gray-700">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>
                        <td className="p-3 text-right text-gray-900">
                          {formatCurrency(order.grand_total)}
                        </td>
                        <td className="p-3 text-right text-gray-700">
                          {formatCurrency(order.paid_amount)}
                        </td>
                        <td className="p-3 text-right text-gray-700">
                          {formatCurrency(order.due_amount)}
                        </td>
                        <td className="p-3 text-center text-gray-700">
                          <div className="flex items-center justify-center gap-1">
                            <UserCircle className="h-4 w-4 text-orange-500" />
                            #{order.customer_id}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-orange-100 font-semibold">
                      <td
                        colSpan={2}
                        className="p-3 text-left text-gray-900"
                      >
                        Total
                      </td>
                      <td className="p-3 text-right text-gray-900">
                        {formatCurrency(
                          salesInvoiceList.reduce(
                            (sum, order) => sum + order.grand_total,
                            0
                          )
                        )}
                      </td>
                      <td className="p-3 text-right text-gray-900">
                        {formatCurrency(
                          salesInvoiceList.reduce(
                            (sum, order) => sum + order.paid_amount,
                            0
                          )
                        )}
                      </td>
                      <td className="p-3 text-right text-gray-900">
                        {formatCurrency(
                          salesInvoiceList.reduce(
                            (sum, order) => sum + order.due_amount,
                            0
                          )
                        )}
                      </td>
                      <td className="p-3"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Receipt className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No Invoices Found</p>
              </div>
            )}
          </div>
          */}
        </div>
      )}

      {/* Order Details Dialog (Radix-based) */}
      <OrderDetailsDialog
        open={showDialog}
        order={selectedOrder}
        onOpenChange={(open) => {
          setShowDialog(open);
          if (!open) {
            setSelectedOrder(null);
          }
        }}
      />
    </>
  );
};

export default SalesDashboard;
