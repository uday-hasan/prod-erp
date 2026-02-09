"use client";
import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  User,
  Calendar,
  DollarSign,
  CreditCard,
  FileText,
  MapPin,
  Phone,
  Mail,
  Printer,
  Clock,
  History,
} from "lucide-react";
import InvoicePreviewModal from "./InvoicePrintView"; // Adjust path as needed
import { useRouter, useSearchParams } from "next/navigation";
import { ORDER_API, INVOICE_LOGS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import Swal from "sweetalert2";
import ProductAndRefund from "./ProductAndRefund";
import {
  OrderData,
  OrderProduct,
} from "@/app/(dashboard)/invoice/list/[id]/page";
import useMeta from "@/hooks/useMeta";
import { OrderStatusCell } from "./OrderStatusCell";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/fotmatCurrency";
import InvoiceReturn from "./InvoiceReturn";
import InvoiceDeliver from "./InvoiceDeliver";
import InvoiceLogsPrintModal from "./InvoiceLogsPrintModal";
import CustomInput from "../shared/custom/CustomInput";
import Link from "next/link";

export interface RefundProduct {
  order_details_id: number;
  product_id: number;
  quantity: number;
  unite_price: number;
  sub_total: number;

  discount: number;
  discount_type: string;
  total_discount: number;

  vat: number;
  total_vat: number;

  grand_total: number;
}

export function recalculateRefund({
  orderProducts,
  refundQuantities,
  discountType = null,
  extraDiscount = 0,
  paidAmount = 0,
  note = "",
}: {
  orderProducts: OrderProduct[];
  refundQuantities: Map<number, number>;
  discountType: string | null;
  extraDiscount: number;
  paidAmount: number;
  note: string;
}) {
  let refundStocks: any[] = [];
  let subTotal = 0;
  let totalVat = 0;
  let totalDiscount = 0;

  orderProducts.forEach((product) => {
    const stock = product.stock;
    const stockId = stock.id;
    const newQtyRaw = refundQuantities.get(stockId) ?? product.quantity;

    const newQty = Math.min(Math.max(newQtyRaw, 0), product.quantity);
    // if (newQty === 0) return;

    // Allow quantity 0 - don't skip, include in payload
    const originalQty = product.quantity;
    const unitPrice = Number(product.unite_price);
    const purchasePrice = Number(stock.purchase_price ?? 0);

    // Handle division by zero - if originalQty is 0, per-unit values should be 0
    const vatPerUnit =
      originalQty > 0 ? Number(product.total_vat) / originalQty : 0;
    const discountPerUnit =
      originalQty > 0 ? Number(product.total_discount) / originalQty : 0;

    const lineSubTotal = newQty * unitPrice;
    const lineVat = newQty * vatPerUnit;
    const lineDiscount = newQty * discountPerUnit;
    const lineGrandTotal = lineSubTotal + lineVat - lineDiscount;

    refundStocks.push({
      product_id: product.product_id,
      stock_id: stockId,
      quantity: newQty,
      purchase_price: purchasePrice,
      unite_price: unitPrice,
      sub_total: lineSubTotal,
      discount: Number(product.discount),
      discount_type: product.discount_type,
      total_discount: lineDiscount,
      vat: vatPerUnit,
      total_vat: lineVat,
      grand_total: lineGrandTotal,
    });

    subTotal += lineSubTotal;
    totalVat += lineVat;
    totalDiscount += lineDiscount;
  });

  let extraDiscountAmount = extraDiscount;

  const grandTotal =
    subTotal + totalVat - (totalDiscount + extraDiscountAmount);
  const payableAmount = Math.max(grandTotal, 0);
  const dueAmount = Math.max(payableAmount - paidAmount, 0);

  return {
    sub_total: Math.round(subTotal * 100) / 100,
    grand_total: Math.round(grandTotal * 100) / 100,
    vat_amount: Math.round(totalVat * 100) / 100,
    discount_amount:
      extraDiscountAmount + Math.round(totalDiscount * 100) / 100,
    extra_discount: extraDiscountAmount,
    discount_type: discountType,
    payable_amount: Math.round(payableAmount * 100) / 100,
    paid_amount: paidAmount,
    due_amount: Math.round(dueAmount * 100) / 100,
    note,
    stocks: refundStocks,
  };
}
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const LoadingSkeleton = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="h-8 w-48 bg-orange-100 rounded animate-pulse mb-6"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-16 w-16 bg-gray-200 rounded animate-pulse"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="h-6 w-32 bg-orange-100 rounded animate-pulse mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-4 bg-gray-200 rounded animate-pulse"
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const OrderNotFound = () => {
  const navigate = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Package className="w-12 h-12 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Order Not Found
        </h2>
        <p className="text-gray-600 mb-6">
          The order you're looking for doesn't exist or has been removed.
        </p>
        <button
          onClick={() => navigate.push("/invoice/list")}
          className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium transition-colors inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Invoice
        </button>
      </div>
    </div>
  );
};

const OrderDetailsView = ({ id }: { id: string }) => {
  const [openLogsPrint, setOpenLogsPrint] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const { checkAccess } = useCheckPermission();
  const orderView = checkAccess("order.view");
  const orderRefund = checkAccess("order.refund");
  const navigate = useRouter();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { token } = useSelector((state: RootState) => state.user);

  const [refundMode, setRefundMode] = useState(false);
  const [refundQuantities, setRefundQuantities] = useState<Map<number, number>>(
    new Map()
  );

  const [openReturnModal, setOpenReturnModal] = useState(false);
  const [returnRemarks, setReturnRemarks] = useState("");
  const [returnLoading, setReturnLoading] = useState(false);
  const [openInstallmentModal, setOpenInstallmentModal] = useState(false);
  const [installmentAmount, setInstallmentAmount] = useState(0);
  const [installmentLoading, setInstallmentLoading] = useState(false);
  const [openUpdateStatusModal, setOpenUpdateStatusModal] = useState(false);
  const [openDueClearDateModal, setOpenDueClearDateModal] = useState(false);
  const [dueClearDate, setDueClearDate] = useState<string>("");
  const [dueClearDateLoading, setDueClearDateLoading] = useState(false);

  // Invoice Logs state
  const [invoiceLogs, setInvoiceLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  const [logsTotal, setLogsTotal] = useState(0);
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });
  const companyName = meta.find((item) => item.meta_key === "Company Name");
  const baseColor = meta.find((item) => item.meta_key === "Invoice Base Color");
  const address = meta.find((item) => item.meta_key === "Company Address");
  const tel = meta.find((item) => item.meta_key === "Tel");
  const contact = meta.find((item) => item.meta_key === "Contact");
  const companyEmail = meta.find((item) => item.meta_key === "Email");
  const website = meta.find((item) => item.meta_key === "Website");
  const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");
  const terms = meta.find(
    (item) => item.meta_key === "Invoice Terms&Condition"
  );

  const searchParams = useSearchParams();
  const isPrint = searchParams.get("isPrint") === "true";
  const [existingDue, setExistingDue] = useState(0);
  const [loadingExistingDue, setLoadingExistingDue] = useState(false);
  const fetchOrder = async () => {
    if (!orderView) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(`${ORDER_API}/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.success && result.data) {
        setOrder(result.data);
        setError(false);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error("Error fetching order:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderView) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await fetch(`${ORDER_API}/${id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const result = await response.json();
        if (result.success && result.data) {
          setOrder(result.data);
          setDueClearDate(result.data.due_pay_date || "");
          setError(false);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error fetching order:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrder();
    }
  }, [id]);

  // Use Effect to handle Auto Print
  useEffect(() => {
    if (!loading && order && isPrint && !loadingExistingDue) {
      handlePrint();
    }
  }, [loading, order, isPrint, loadingExistingDue]);

  useEffect(() => {
    if (order) {
      (async () => {
        setLoadingExistingDue(true);
        try {
          const response = await fetch(
            `${ORDER_API}/customer/${order.customer_id}/due-orders`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            }
          );
          const result = await response.json();
          if (result.success) {
            const dueOrders = result.data;
            const totalDue = dueOrders.reduce(
              (total: number, order: OrderData) => total + order.due_amount,
              0
            );
            setExistingDue(totalDue);
          } else {
            setExistingDue(0);
          }
        } catch (error) {
          console.log(error);
        } finally {
          setLoadingExistingDue(false);
        }
      })();
    }
  }, [order]);

  // Fetch Invoice Logs
  const fetchInvoiceLogs = async () => {
    if (!id || !token) return;

    setLogsLoading(true);
    try {
      const response = await fetch(
        `${INVOICE_LOGS_API}?invoice_id=${id}&per_page=20&page=${logsPage}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const result = await response.json();
      if (result.success && result.data) {
        setInvoiceLogs(result.data);
        setLogsTotalPages(result.meta.last_page);
        setLogsTotal(result.meta.total);
      }
    } catch (error) {
      console.error("Error fetching invoice logs:", error);
    } finally {
      setLogsLoading(false);
    }
  };

  // Fetch logs when component mounts or page changes
  useEffect(() => {
    if (id && token) {
      fetchInvoiceLogs();
    }
  }, [id, token, logsPage]);

  const handlePrint = () => {
    setShowPreviewModal(true);
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!orderView) {
    return <Unauthorized requiredPermission="order.view" />;
  }
  if (error || !order) {
    return <OrderNotFound />;
  }

  const onReturn = async () => {
    setReturnLoading(true);
    try {
      const res = await fetch(`${ORDER_API}/return/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          note: returnRemarks,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setOpenReturnModal(false);
        await fetchOrder(); // Refetch order data
        await fetchInvoiceLogs(); // Refetch logs
        Swal.fire({
          title: result.message || "Order returned",
          text: "Order returned successfully",
          timer: 2500,
          icon: "success",
        });
      } else {
        setOpenReturnModal(false);
        Swal.fire({
          title: result.message || "Order returned faild",
          text: "Order returned faild",
          timer: 2500,
          icon: "error",
        });
      }
    } catch (error) {
      setOpenReturnModal(false);
      Swal.fire({
        title: "Something went wrong when trying to return order",
        text: "Order returned faild",
        timer: 2500,
        icon: "error",
      });
    } finally {
      setReturnLoading(false);
    }
  };

  const handleInstallment = async () => {
    setInstallmentLoading(true);
    try {
      const response = await fetch(`${ORDER_API}/${id}/installment`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paid_amount: Number(installmentAmount),
        }),
      });

      const result = await response.json();
      if (result.success) {
        setOpenInstallmentModal(false);
        setInstallmentAmount(0);
        await fetchOrder(); // Refetch order data
        await fetchInvoiceLogs(); // Refetch logs
        Swal.fire({
          title: "Success",
          text: "Payment added successfully",
          icon: "success",
        });
      } else {
        Swal.fire({
          title: "Error",
          text: result.message || "Failed to add payment",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Installment error:", error);
      Swal.fire({
        title: "Error",
        text: "Something went wrong",
        icon: "error",
      });
    } finally {
      setInstallmentLoading(false);
    }
  };

  const handleDueClearDate = async () => {
    setDueClearDateLoading(true);
    try {
      const response = await fetch(`${ORDER_API}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          due_pay_date: dueClearDate || null,
          status: order.status,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setOpenDueClearDateModal(false);
        await fetchOrder(); // Refetch order data
        await fetchInvoiceLogs(); // Refetch logs
        Swal.fire({
          title: "Success",
          text: dueClearDate
            ? "Due clear date set successfully"
            : "Due clear date removed successfully",
          icon: "success",
        });
      } else {
        Swal.fire({
          title: "Error",
          text: result.message || "Failed to update due clear date",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Due clear date error:", error);
      Swal.fire({
        title: "Error",
        text: "Something went wrong",
        icon: "error",
      });
    } finally {
      setDueClearDateLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate.back()}
            className="no-print flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Invoice
          </button>

          <div className="flex gap-3">
            {/* Add Installment Button - when there's due amount and order is not canceled/returned */}
            {order.due_amount > 0 &&
              !["canceled", "returned"].includes(order.status) &&
              checkAccess("order.update") && (
                <button
                  onClick={() => {
                    setInstallmentAmount(order.due_amount);
                    setOpenInstallmentModal(true);
                  }}
                  className="px-4 py-2 border-2 border-orange-600 text-orange-600 bg-white rounded-lg hover:bg-orange-50 text-sm font-medium transition-colors"
                >
                  Due Adjustment
                </button>
              )}

            {/* Set Due Clear Date Button */}
            {order.due_amount > 0 &&
              !["canceled", "returned"].includes(order.status) &&
              checkAccess("order.update") && (
                <button
                  onClick={() => {
                    setDueClearDate(order.due_pay_date || "");
                    setOpenDueClearDateModal(true);
                  }}
                  className="px-4 py-2 border-2 border-blue-600 text-blue-600 bg-white rounded-lg hover:bg-blue-50 text-sm font-medium transition-colors"
                >
                  {order.due_pay_date ? "Update" : "Set"} Due Clear Date
                </button>
              )}

            {/* Update Status Button - when order is pending or approved */}
            {(order.status === "pending" || order.status === "approved") &&
              checkAccess("order.update") && (
                <button
                  onClick={() => setOpenUpdateStatusModal(true)}
                  className="px-4 py-2 border-2 border-blue-600 text-blue-600 bg-white rounded-lg hover:bg-blue-50 text-sm font-medium transition-colors"
                >
                  Update Status
                </button>
              )}

            {/* Deliver Button - when order is approved */}
            {order.status === "approved" && (
              <InvoiceDeliver
                order={order}
                setData={setOrder}
                onSuccess={async () => {
                  await fetchOrder();
                  await fetchInvoiceLogs();
                }}
              />
            )}

            {/* Return Button - when order is delivered */}
            {order.status === "delivered" && (
              <button
                onClick={() => {
                  setOpenReturnModal(true);
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium transition-colors"
              >
                Return
              </button>
            )}

            {/* Refund Button - when order is delivered */}
            {order.status === "delivered" && (
              <button
                onClick={() => {
                  setRefundMode(true);
                  const map = new Map();
                  order.products.forEach((p) =>
                    map.set(p.stock.id, p.quantity)
                  );
                  setRefundQuantities(map);
                }}
                className={`px-4 py-2 border-2 border-orange-600 text-orange-600 bg-white rounded-lg hover:bg-orange-50 text-sm font-medium transition-colors ${
                  !orderRefund && "hidden"
                }`}
              >
                Refund
              </button>
            )}
            {/* Refund Button - when order is delivered */}
            {["approved", "pending"].includes(order.status) && (
              <button
                onClick={() => {}}
                className={` border-2 border-orange-600 text-orange-600 bg-white rounded-lg hover:bg-orange-50 text-sm font-medium transition-colors`}
              >
                <Link
                  className="px-4 py-2"
                  href={`/invoice?invoiceId=${order.id}`}
                >
                  Edit
                </Link>
              </button>
            )}

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium text-sm transition-colors flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="print-area">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {order.order_number}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(order.order_date)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between gap-3">
                    Payment Statius:
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        order.payment_status === "paid"
                          ? "bg-green-100 text-green-800"
                          : order.payment_status === "partial"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {order.payment_status.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    Order Status:
                    <span className="px-3 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-800">
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-xs font-medium text-orange-600 mb-1">
                    Subtotal
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(order.sub_total)}
                  </p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-xs font-medium text-orange-600 mb-1">
                    VAT
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(order.vat_amount)}
                  </p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-xs font-medium text-orange-600 mb-1">
                    Discount
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(order.discount_amount)}
                  </p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-xs font-medium text-orange-600 mb-1">
                    Grand Total
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(order.grand_total)}
                  </p>
                </div>
              </div>
            </div>

            <ProductAndRefund
              id={id}
              order={order}
              // setOrder={setOrder}
              refundQuantities={refundQuantities}
              setRefundMode={setRefundMode}
              setRefundQuantities={setRefundQuantities}
              refundMode={refundMode}
              token={token!}
              canRefund={orderRefund}
              onRefundSuccess={async () => {
                await fetchOrder();
                await fetchInvoiceLogs();
              }}
            />

            {/* Invoice History */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-orange-600" />
                  Invoice History
                </h2>

                <button
                  onClick={() => setOpenLogsPrint(true)}
                  className="px-3 py-1.5 text-sm bg-orange-600 text-white rounded hover:bg-orange-700 flex items-center gap-2"
                >
                  <Printer size={16} />
                  Print
                </button>
              </div>

              {logsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-20 bg-gray-200 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : invoiceLogs.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  No history available
                </p>
              ) : (
                <>
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {invoiceLogs.map((log) => (
                      <div
                        key={log.id}
                        className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-orange-400 transition-all duration-200"
                      >
                        {/* Header Section */}
                        <div className="flex items-start justify-between mb-3 w-full">
                          <div className="flex items-start gap-3 w-[70%] ">
                            <div className="mt-1 p-2 bg-orange-50 rounded-lg">
                              <FileText className="w-4 h-4 text-orange-600" />
                            </div>
                            <div>
                              <h3 className="text-base font-semibold text-gray-900 mb-1">
                                {log.action}
                              </h3>
                              {log.remarks && (
                                <p
                                  className="text-sm text-gray-600 leading-relaxed remarks-content"
                                  dangerouslySetInnerHTML={{
                                    __html: log.remarks,
                                  }}
                                ></p>
                              )}
                            </div>
                          </div>

                          {/* Amount Section */}
                          <div className="flex flex-col items-end gap-1 ml-4 w-[30%] ">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-orange-600">
                              <span>{formatCurrency(log.amount)}</span>
                            </div>
                            {log.paid_amount !== undefined && (
                              <div className="text-xs text-gray-500">
                                Paid:{" "}
                                <span className="font-medium text-green-600">
                                  {formatCurrency(log.paid_amount)}
                                </span>
                              </div>
                            )}
                            {log.due_amount !== undefined && (
                              <div className="text-xs text-gray-500">
                                Due:{" "}
                                <span className="font-medium text-red-600">
                                  {formatCurrency(log.due_amount)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Footer Section */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{formatDate(log.created_at)}</span>
                            <span className="text-gray-400">•</span>
                            <span>
                              {new Date(log.created_at).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </span>
                          </div>

                          {log.user && (
                            <div
                              className="flex items-center gap-1.5 text-xs group cursor-pointer"
                              title={`${log.user.name} (${log.user.email})`}
                            >
                              <User className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                              <span className="text-gray-600 group-hover:text-blue-600 group-hover:underline transition-colors">
                                {log.user.name}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {logsTotalPages > 1 && (
                    <div className="mt-4 flex items-center justify-between border-t pt-4">
                      <button
                        onClick={() =>
                          setLogsPage((prev) => Math.max(1, prev - 1))
                        }
                        disabled={logsPage === 1}
                        className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <span className="text-sm text-gray-600">
                        Page {logsPage} of {logsTotalPages}
                      </span>
                      <button
                        onClick={() =>
                          setLogsPage((prev) =>
                            Math.min(logsTotalPages, prev + 1)
                          )
                        }
                        disabled={logsPage === logsTotalPages}
                        className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Payment Summary */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-orange-600" />
                Payment Summary
              </h2>

              {order.status === "returned" || order.status === "canceled" ? (
                <div className="flex items-center justify-center p-6">
                  <span
                    className={`px-4 py-2 rounded-lg text-sm font-bold ${
                      order.status === "returned"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {order.status.toUpperCase()}
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Payable Amount:</span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(order.payable_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Paid Amount:</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(order.paid_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm pt-3 border-t border-gray-200">
                    <span className="text-gray-600">Due Amount:</span>
                    <span className="font-bold text-orange-600 text-lg">
                      {formatCurrency(order.due_amount)}
                    </span>
                  </div>

                  {order.due_amount > 0 &&
                    order.due_pay_date &&
                    !["canceled", "returned"].includes(order.status) && (
                      <div className="flex justify-between text-sm pt-2">
                        <span className="text-gray-600">Due Clear Date:</span>
                        <span className="font-semibold text-blue-600">
                          {formatDate(order.due_pay_date)}
                        </span>
                      </div>
                    )}

                  {order.payment_method && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-2 text-sm">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Payment Method:</span>
                        <span className="font-semibold text-gray-900 capitalize">
                          {order.payment_method}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Billing Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-orange-600" />
                Billing Information
              </h2>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Billing Number</p>
                  <p className="font-semibold text-gray-900">
                    {order?.billing?.billing_number || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-1">Company Name</p>
                  <p className="font-semibold text-gray-900">
                    {order.customer.company_name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Customer Name</p>
                  <p className="font-semibold text-gray-900">
                    {order?.billing?.customer_name || "N/A"}
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Email</p>
                    <p className="font-medium text-gray-900">
                      {order?.billing?.customer_email || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Phone</p>
                    <p className="font-medium text-gray-900">
                      {order?.billing?.customer_phone || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Address</p>
                    <p className="font-medium text-gray-900">
                      {order?.billing?.billing_address || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            {/* Note */}
            {order.note && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-orange-600" />
                  Order Note
                </h2>
                <p className="text-gray-700 bg-orange-50 border border-orange-200 rounded-lg p-4">
                  {order.note}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <InvoiceReturn
        open={openReturnModal}
        setOpen={setOpenReturnModal}
        onReturn={() => {
          onReturn();
        }}
        loading={returnLoading}
        remarks={returnRemarks}
        setRemarks={setReturnRemarks}
      />

      {/* Installment Modal */}
      <AlertDialog
        open={openInstallmentModal}
        onOpenChange={setOpenInstallmentModal}
      >
        <AlertDialogContent className="border-orange-300">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-orange-700">
              Add Installment Payment
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Add a payment towards the due amount of{" "}
              {formatCurrency(order.due_amount)}
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Amount
              </label>
              <CustomInput
                // type="number"
                value={installmentAmount.toString()}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (value > order.due_amount) {
                    setInstallmentAmount(order.due_amount);
                  } else {
                    setInstallmentAmount(value);
                  }
                }}
                placeholder="Enter amount"
              />
            </div>
          </div>

          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              disabled={
                installmentLoading ||
                installmentAmount <= 0 ||
                installmentAmount > order.due_amount
              }
              variant="primary"
              onClick={handleInstallment}
            >
              {installmentLoading ? "Processing..." : "Add Payment"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Update Status Modal */}
      {openUpdateStatusModal && (
        <OrderStatusCell
          order={order as any}
          setOrder={setOrder as any}
          setData={() => {}}
          open={openUpdateStatusModal}
          setOpen={setOpenUpdateStatusModal}
          onSuccess={async () => {
            await fetchOrder();
            await fetchInvoiceLogs();
          }}
        />
      )}

      {/* Due Clear Date Modal */}
      <AlertDialog
        open={openDueClearDateModal}
        onOpenChange={setOpenDueClearDateModal}
      >
        <AlertDialogContent className="border-blue-300">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-blue-700">
              {order?.due_pay_date ? "Update" : "Set"} Due Clear Date
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Set a clear date for the due amount of{" "}
              {formatCurrency(order?.due_amount || 0)}
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Clear Date
              </label>
              <CustomInput
                type="date"
                value={dueClearDate}
                onChange={(e) => setDueClearDate(e.target.value)}
                placeholder="Select date"
              />
            </div>
          </div>

          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {dueClearDate && (
              <Button
                disabled={dueClearDateLoading}
                variant="outline"
                type="button"
                onClick={() => {
                  setDueClearDate("");
                  // handleDueClearDate();
                }}
                className="border-red-600 text-red-600 hover:bg-red-50"
              >
                {dueClearDateLoading ? "Removing..." : "Remove Date"}
              </Button>
            )}
            <Button
              disabled={dueClearDateLoading}
              variant="primary"
              onClick={handleDueClearDate}
            >
              {dueClearDateLoading ? "Saving..." : "Save Date"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {order && (
        <InvoicePreviewModal
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          order={order}
          companyInfo={{
            name: companyName?.meta_value || "Codex Oil International",
            address: address?.meta_value || "Company Address",
            contact: contact?.meta_value || "+1 123-456-7890",
            tel: tel?.meta_value || "+1 987-654-3210",
            email: companyEmail?.meta_value || "hello@salford.com",
            website: website?.meta_value || "www.salfordco.com",
            logo: websiteLogo?.meta_value || "",
            baseColor: baseColor?.meta_value || "#f97316",
            terms: terms?.meta_value || "",
          }}
          themeColor={baseColor?.meta_value || "#f97316"}
          existingDue={existingDue}
        />
      )}
      <InvoiceLogsPrintModal
        isOpen={openLogsPrint}
        onClose={() => setOpenLogsPrint(false)}
        invoiceId={id}
        token={token!}
        logsTotal={logsTotal}
        customer={{
          name: order.billing?.customer_name,
          phone: order.billing?.customer_phone,
          email: order.billing?.customer_email,
        }}
        companyLogo={websiteLogo?.meta_value || ""}
        themeColor={baseColor?.meta_value || "#f97316"}
      />
    </div>
  );
};

export default OrderDetailsView;
