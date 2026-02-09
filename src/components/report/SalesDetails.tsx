"use client";
import { Order } from "@/hooks/reports/useSalesReport";
import { formatCurrency } from "@/lib/fotmatCurrency";
import React from "react";
import { useRouter } from "next/navigation";
import { ICustomer } from "@/hooks/useCustomers";

export default function SalesDetails({
  orders,
  customer,
}: {
  orders: Order[];
  customer: ICustomer | null;
}) {
  const router = useRouter();

  const handleGenerateStatement = () => {
    // Store orders in sessionStorage to pass to statement page
    sessionStorage.setItem("statement_orders", JSON.stringify(orders));
    if (customer !== null) {
      sessionStorage.setItem("customer", JSON.stringify(customer));
    }
    // Open statement page in new tab
    window.open("/reports/statement", "_blank");
  };

  if (!orders.length)
    return (
      <div className="text-center py-12 text-gray-500">No orders found</div>
    );

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
        <button
          onClick={handleGenerateStatement}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium text-sm"
        >
          Generate Statement
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-orange-50 border-b-2 border-orange-200">
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                Order #
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                Date
              </th>
              {customer === null && (
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">
                  Customer
                </th>
              )}
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                Subtotal
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                Total
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-900">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.order_id}
                className="border-b border-orange-100 hover:bg-orange-50"
              >
                <td className="px-4 py-3 text-sm text-gray-900">
                  {order.order_number}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                {customer === null && (
                  <td className="px-4 py-3 text-sm text-gray-900">
                    Customer {order.customer_id}
                  </td>
                )}
                <td className="px-4 py-3 text-sm text-right text-gray-900">
                  {formatCurrency(order.sub_total.toString())}
                </td>
                <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                  {formatCurrency(order.grand_total.toString())}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                      order.status === "completed"
                        ? "bg-orange-500 text-white"
                        : order.status === "pending"
                        ? "bg-orange-200 text-orange-900"
                        : "bg-orange-100 text-orange-800"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
