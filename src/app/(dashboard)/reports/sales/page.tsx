"use client";

import React, { useMemo, useState } from "react";
import {
    AlertCircle,
    BadgePercent,
    CheckCircle,
    Clock,
    DollarSign,
    Loader2,
    Percent,
    ShoppingBag,
    Sparkles,
    Truck,
    Wallet,
    XCircle,
} from "lucide-react";

import DateFilter from "@/components/shared/custom/DateFilter";
import { Button } from "@/components/ui/button";
import PrintSalesOrders from "@/components/report/PrintSalesOrders";
import { useGetSalesSummary } from "@/hooks/reports/useGetSalesSummary";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";
import Link from "next/link";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

const getCurrentMonthDates = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const formatDate = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    };

    return {
        start_date: formatDate(firstDay),
        end_date: formatDate(lastDay),
        all: 0,
        order_by: "asc"
    };
};

const SalesReportOverviewPage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_sale.view") || checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState(getCurrentMonthDates());
    const [openPrint, setOpenPrint] = useState(false);

    const { data, loading, error } = useGetSalesSummary(
        hasPermission,
        filters.start_date,
        filters.end_date,
        { all: filters.all, order_by: filters.order_by as "asc" | "desc" }
    );

    const report = data?.data;
    const orders = report?.order_list ?? [];

    const isInitialLoading = loading && !report;
    // const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;
    const dateRangeLabel =
        filters.all !== 1
            ? `${filters.start_date} to ${filters.end_date}`
            : "All Time";


    const summaryCards = useMemo(() => {
        if (!report) return [];
        return [
            {
                key: "total_sales",
                label: "Total Sales",
                value: report.total_sales,
                isCurrency: true,
                icon: DollarSign,
                iconColor: "text-orange-600",
            },
            {
                key: "total_sub_total",
                label: "Sub Total",
                value: report.total_sub_total,
                isCurrency: true,
                icon: ShoppingBag,
                iconColor: "text-emerald-600",
            },
            {
                key: "total_discount_amount",
                label: "Discount",
                value: report.total_discount_amount,
                isCurrency: true,
                icon: BadgePercent,
                iconColor: "text-indigo-600",
            },
            {
                key: "total_extra_discount",
                label: "Extra Discount",
                value: report.total_extra_discount,
                isCurrency: true,
                icon: Sparkles,
                iconColor: "text-purple-600",
            },
            {
                key: "total_vat",
                label: "VAT",
                value: report.total_vat,
                isCurrency: true,
                icon: Percent,
                iconColor: "text-blue-600",
            },
            {
                key: "total_paid_amount",
                label: "Paid Amount",
                value: report.total_paid_amount,
                isCurrency: true,
                icon: CheckCircle,
                iconColor: "text-green-600",
            },
            {
                key: "total_due_amount",
                label: "Due Amount",
                value: report.total_due_amount,
                isCurrency: true,
                icon: Wallet,
                iconColor: "text-yellow-600",
            },
            {
                key: "total_pending_order",
                label: "Pending Orders",
                value: report.total_pending_order,
                icon: Clock,
                iconColor: "text-amber-600",
            },
            {
                key: "total_approved_order",
                label: "Approved Orders",
                value: report.total_approved_order,
                icon: CheckCircle,
                iconColor: "text-emerald-600",
            },
            {
                key: "total_delivered_order",
                label: "Delivered Orders",
                value: report.total_delivered_order,
                icon: Truck,
                iconColor: "text-cyan-600",
            },
            {
                key: "total_refund_order",
                label: "Refund Orders",
                value: report.total_refund_order,
                icon: XCircle,
                iconColor: "text-red-600",
            },
            {
                key: "total_canceled_order",
                label: "Canceled Orders",
                value: report.total_canceled_order,
                icon: AlertCircle,
                iconColor: "text-rose-600",
            },
        ];
    }, [report]);

    if (!hasPermission) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600">You do not have permission to view sales reports.</p>
                </div>
            </div>
        );
    }

    if (isInitialLoading) {
        return (
            <div className="min-h-screen p-6 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="animate-spin text-orange-500 mx-auto mb-4" size={48} />
                    <p className="text-gray-600">Loading sales report...</p>
                </div>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
                    <p className="text-gray-600">{error || "Failed to load sales report"}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 -mt-20">
            <div className="flex justify-end">
                <div className="flex justify-end">
                    <DateFilter filters={filters} setFilters={setFilters} mode="from-to" showAll={true} />
                </div>
            </div>

            {summaryCards.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {summaryCards.map((card) => {
                        const Icon = card.icon;
                        const formattedValue = card.isCurrency
                            ? formatCurrency(card.value)
                            : card.value.toLocaleString();
                        return (
                            <div
                                key={card.key}
                                className="bg-white rounded-lg p-4 border border-orange-100 hover:border-orange-300 transition"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                            {card.label}
                                        </p>
                                        <p className="text-xl font-semibold text-gray-900">{formattedValue}</p>
                                    </div>
                                    <div className="p-2 rounded-full bg-orange-50">
                                        <Icon className={card.iconColor} size={20} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="bg-white rounded-lg border-2 border-orange-100 p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">Orders</h2>
                        <p className="text-sm text-gray-500">{dateRangeLabel}</p>
                    </div>
                    <div className="flex gap-2">

                        <div>

                            <CustomBasicSelect data={[
                                {
                                    label: "Oldest first",
                                    value: "asc"
                                },
                                {
                                    label: "Newest first",
                                    value: "desc"
                                },
                            ]} onChange={(value) => setFilters({ ...filters, order_by: value })} value={filters.order_by} />
                        </div>
                        <Button variant="primary" onClick={() => setOpenPrint(true)} disabled={orders.length === 0}>
                            Export Orders
                        </Button>
                    </div>
                </div>

                {orders.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="bg-orange-50 text-gray-700">
                                    <th className="p-3 border-b text-left">Invoice No</th>
                                    <th className="p-3 border-b text-left">Date</th>
                                    <th className="p-3 border-b text-left">Products</th>
                                    <th className="p-3 border-b text-center">Quantity</th>
                                    <th className="p-3 border-b text-right">Sub Total</th>
                                    <th className="p-3 border-b text-right">Grand Total</th>
                                    <th className="p-3 border-b text-right">Paid</th>
                                    <th className="p-3 border-b text-right">Due</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order.order_id} className="border-b hover:bg-orange-50/70 transition">
                                        <td className=" font-medium text-gray-900">
                                            <Link className="p-3 underline" href={`/invoice/list/${order.order_id}?isPrint=true`}>
                                                {order.invoice_no}
                                            </Link>
                                        </td>
                                        <td className="p-3 text-gray-700">
                                            {new Date(order.order_date).toLocaleDateString()}
                                        </td>
                                        <td className="p-3 text-gray-700">
                                            <div className="flex flex-col gap-1.5">
                                                {order.products?.map((p, index) => (
                                                    <div key={index} className="text-sm">
                                                        {p.product.name}
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-3 text-gray-700">
                                            <div className="flex flex-col items-center gap-1.5">
                                                {order.products?.map((p, index) => (
                                                    <div key={index}>
                                                        <span className="text-xs font-semibold bg-sky-500 text-white px-2 py-0.5 rounded-full min-w-[28px] text-center inline-block">
                                                            {p.quantity}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </td>

                                        {/* <td className="p-3 text-gray-700">
                                            <div className="flex flex-col gap-1.5">
                                                {order.products && order.products.map((p, index) => (
                                                    <div key={index} className="flex items-center gap-2">
                                                        <span className="text-sm">{p.product.name}</span>
                                                        <span className="text-xs font-semibold bg-sky-500 text-white px-2 py-0.5 rounded-full min-w-[28px] text-center">
                                                            {p.quantity}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </td> */}
                                        <td className="p-3 text-right text-gray-700">
                                            {formatCurrency(order.sub_total)}
                                        </td>
                                        <td className="p-3 text-right text-gray-900 font-semibold">
                                            {formatCurrency(order.grand_total)}
                                        </td>
                                        <td className="p-3 text-right text-gray-700">
                                            {formatCurrency(order.paid_amount)}
                                        </td>
                                        <td className="p-3 text-right text-gray-700">
                                            {formatCurrency(order.due_amount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">No order data available for this period.</p>
                )}
            </div>
            <PrintSalesOrders
                open={openPrint}
                onClose={() => setOpenPrint(false)}
                orders={orders}
                dateRange={dateRangeLabel}
                reportTitle="Sales Orders Report"
                showProductDetails={true}
                subjectDetails={{
                    title: "",
                    fields: [
                        {
                            label: "",
                            value: ""
                        }
                    ]
                }}
            />
        </div>
    );
};

export default SalesReportOverviewPage;

