"use client";

import { DRAFT_ORDER_API } from "@/api/api";
import { DraftOrderResponse } from "@/hooks/draft-order/useDraftOrders";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { RootState } from "@/redux/rootReducer";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  FileText,
  Package,
  User,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function SingleDraft({ id }: { id: number }) {
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const { token } = useSelector((state: RootState) => state.user);
  const createInvoice = checkAccess("order.create");
  const [data, setData] = useState<DraftOrderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDraft = async () => {
      try {
        const res = await fetch(`${DRAFT_ORDER_API}/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        } else {
          setError(json.message || "Failed to fetch draft details");
        }
      } catch (err) {
        setError("An error occurred while fetching draft details");
      } finally {
        setLoading(false);
      }
    };

    if (id && token) {
      fetchDraft();
    }
  }, [id, token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500">
        <FileText className="w-12 h-12 mb-4 text-gray-400" />
        <p className="text-lg font-medium">{error || "Draft not found"}</p>
        <button
          onClick={() => router.back()}
          className="mt-4 text-orange-600 hover:text-orange-700 font-medium flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back
        </button>
      </div>
    );
  }

  return (
    <div className=" p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="text-gray-500 hover:text-gray-700 mb-2 flex items-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Orders
          </button>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            Order #{data.order_number}
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${data.status === "pending"
                ? "bg-orange-100 text-orange-700"
                : "bg-gray-100 text-gray-700"
                }`}
            >
              {data.status}
            </span>
          </h1>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {new Date(data.created_at).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <CreditCard className="w-4 h-4" />
              Total: ৳{data.grand_total}
            </div>
          </div>
        </div>
        {createInvoice && data.status === "pending" && (
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/invoice?draft_id=${data.id}`)}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium shadow-sm"
            >
              Convert to Invoice
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-orange-100 overflow-hidden shadow-sm">
            <div className="bg-orange-50/50 px-6 py-4 border-b border-orange-100">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-orange-600" />
                Order Items
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-medium">
                  <tr>
                    <th className="px-6 py-3 text-left">Product</th>
                    <th className="px-6 py-3 text-center">Qty</th>
                    <th className="px-6 py-3 text-right">Price</th>
                    <th className="px-6 py-3 text-right">Discount</th>
                    <th className="px-6 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.details.map((item) => {
                    const individualGrand = (item.quantity * Number(item.product?.selling_price)) - Number(item.total_discount);
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">
                            {item.product?.name || "Unknown Product"}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-gray-600">
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4 text-right text-gray-600">
                          {formatCurrency(item?.product?.selling_price || "")}
                        </td>
                        <td className="px-6 py-4 text-right text-gray-600">
                          {formatCurrency(item?.total_discount || "")}
                        </td>
                        <td className="px-6 py-4 text-right font-medium text-gray-900">
                          {formatCurrency(individualGrand)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot className="bg-gray-50/50">
                  <tr>
                    <td
                      colSpan={2}
                      className="px-6 py-4 text-right font-medium text-gray-600"
                    >
                      Subtotal
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-900">
                      ৳{data.sub_total}
                    </td>
                  </tr>
                  <tr>
                    <td
                      colSpan={2}
                      className="px-6 py-4 text-right font-medium text-orange-600"
                    >
                      Grand Total
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-orange-600 text-lg">
                      ৳{data.grand_total}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {data.note && (
            <div className="bg-white rounded-xl border border-orange-100 p-6 shadow-sm">
              <h3 className="font-medium text-gray-900 mb-2">Note</h3>
              <p className="text-gray-600 text-sm">{data.note}</p>
            </div>
          )}
        </div>

        {/* Sidebar - Customer Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-orange-100 overflow-hidden shadow-sm">
            <div className="bg-orange-50/50 px-6 py-4 border-b border-orange-100">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <User className="w-5 h-5 text-orange-600" />
                Customer Details
              </h2>
            </div>
            <div className="p-6 space-y-4">
              {data.customer ? (
                <>
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Name</div>
                    <div className="font-medium text-gray-900">
                      {data.customer.name}
                    </div>
                  </div>
                  {data.customer.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="w-4 h-4 text-gray-400 mt-0.5" />
                      <div className="text-sm text-gray-600 break-all">
                        {data.customer.email}
                      </div>
                    </div>
                  )}
                  {data.customer.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <div className="text-sm text-gray-600">
                        {data.customer.phone}
                      </div>
                    </div>
                  )}
                  {(data.customer.address || data.customer.city) && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                      <div className="text-sm text-gray-600">
                        {[
                          data.customer.address,
                          data.customer.city,
                          data.customer.state,
                          data.customer.postal_code,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-sm text-gray-500 italic">
                  No customer information available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
