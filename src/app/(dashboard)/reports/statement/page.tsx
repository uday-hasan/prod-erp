"use client";
import { Order } from "@/hooks/reports/useSalesReport";
import { ICustomer } from "@/hooks/useCustomers";
import { formatCurrency } from "@/lib/fotmatCurrency";
import React, { useEffect, useState } from "react";

export default function StatementPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customer, setCustomer] = useState<ICustomer | null>(null);

  useEffect(() => {
    const storedOrders = sessionStorage.getItem("statement_orders");
    const storedCustomer = sessionStorage.getItem("customer");
    if (storedCustomer) {
      setCustomer(JSON.parse(storedCustomer));
    }
    if (storedOrders) {
      setOrders(JSON.parse(storedOrders));
    }
  }, []);

  const handlePrint = () => window.print();

  const downloadCSV = () => {
    const headers = [
      "Order ID,Customer ID,Date,Product Name,Qty,Price,Subtotal,Grand Total",
    ];

    const rows: string[] = [];

    orders.forEach((order) => {
      const dateTime = `"${new Date(order.created_at).toLocaleString()}"`; // FIXED

      order.products.forEach((p) => {
        const subtotal = (Number(p.price) * p.quantity).toFixed(2);

        rows.push(
          [
            order.order_number,
            order.customer_id,
            dateTime, // <-- wrapped in quotes
            p.product_name,
            p.quantity,
            p.price,
            subtotal,
            p.grand_total,
          ].join(",")
        );
      });
    });

    const csvContent = [...headers, ...rows].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-statement-${Date.now()}.csv`;
    a.click();
  };

  const totals = {
    subtotal: orders.reduce((sum, o) => sum + o.sub_total, 0),
    grandTotal: orders.reduce((sum, o) => sum + o.grand_total, 0),
  };

  if (!orders.length)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        No orders to display
      </div>
    );

  return (
    <div className="statement-wrapper">
      {/* Header Actions - Hidden in Print */}
      <div className="print:hidden bg-orange-500 p-4 sticky top-0 z-20 shadow-md flex justify-between">
        <button
          onClick={handlePrint}
          className="bg-white text-orange-600 px-4 py-2 rounded font-semibold"
        >
          🖨️ Print Statement
        </button>

        <button
          onClick={downloadCSV}
          className="bg-white text-orange-600 px-4 py-2 rounded font-semibold"
        >
          📁 Export CSV
        </button>
      </div>

      {/* PRINT CONTENT */}
      <div className="statement-content p-2 ">
        <div className="mb-8 border-b-2 border-orange-500 pb-4 flex flex-row-reverse justify-between">
          {customer && (
            <div>
              <h1>Name: {customer?.name}</h1>
              <h1>Email: {customer?.email}</h1>
              <h1>Phone: {customer?.phone}</h1>
            </div>
          )}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              SALES STATEMENT
            </h1>
            <p className="text-gray-600 mt-1">
              Generated on {new Date().toLocaleDateString()}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Total Orders: {orders.length}
            </p>
          </div>
        </div>

        {/* TABLE */}
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-orange-500 text-white">
              <th className="border border-gray-300 px-4 py-3 text-center">
                Date
              </th>
              <th className="border border-gray-300 px- py-3 text-center">
                Invoice ID
              </th>
              <th className="border border-gray-300 px-4 py-3 text-right">
                Grand Total
              </th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.order_id} className="hover:bg-orange-50">
                <td className="border border-gray-300 px-4 py-3 text-center text-xs">
                  {new Date(order.created_at).toLocaleDateString()}
                  <br />
                  {new Date(order.created_at).toLocaleTimeString()}
                </td>
                <td className="border  border-gray-300 text-center py-3 font-medium">
                  {order.order_number}
                </td>

                {/* <td className="border border-gray-300 px-4 py-3 text-sm">
                  {order.products.map((p, i) => (
                    <p key={i}>
                      {p.product_name}, Qty: {p.quantity},{" "}
                      {formatCurrency(p.price)}
                      {i < order.products.length - 1} |{" "}
                      {`${p.quantity} * ${p.price} = ${
                        p.quantity * Number(p.price)
                      }`}
                    </p>
                  ))}
                </td> */}

                {/* <td className="border border-gray-300 px-4 py-3 text-center">
                  {customer ? customer.name : order.customer_id}
                </td> */}

                <td className="border border-gray-300 px-4 py-3 text-right">
                  <div className="text-gray-700">
                    {/* {formatCurrency(order.sub_total.toString())} */}
                  </div>
                  <div className="text-orange-600 font-bold">
                    {formatCurrency(order.grand_total.toString())}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr className="bg-orange-100 font-bold">
              <td colSpan={2} className="border px-4 py-3 text-right">
                TOTAL:
              </td>
              <td className="border px-4 py-3 text-right">
                <div>{formatCurrency(totals.subtotal.toString())}</div>
                <div className="text-orange-600 text-lg">
                  {formatCurrency(totals.grandTotal.toString())}
                </div>
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-8 text-center text-gray-500 text-sm border-t pt-4">
          This is a computer-generated statement and does not require a
          signature.
        </div>
      </div>

      {/* PRINT FIXES */}
      <style jsx global>{`
        @media print {
          body {
            margin: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Remove EVERYTHING except statement */
          body * {
            visibility: hidden !important;
          }

          .statement-wrapper,
          .statement-wrapper * {
            visibility: visible !important;
          }

          .statement-wrapper {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            width: 100% !important;
          }

          .print\\:hidden {
            display: none !important;
          }

          @page {
            size: A4;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}
