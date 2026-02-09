"use client";

import { useMemo, useState } from "react";
import { AlertCircle, BadgePercent, CheckCircle, DollarSign, Loader2, Percent, Wallet } from "lucide-react";

import DateFilter from "@/components/shared/custom/DateFilter";
import { Button } from "@/components/ui/button";
import PrintSalesOrders from "@/components/report/PrintSalesOrders";
import { ICustomer } from "@/hooks/useCustomers";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useGetSalesSummary } from "@/hooks/reports/useGetSalesSummary";
import { formatCurrency } from "@/lib/fotmatCurrency";

import SalesCustomerSidebar from "../_components/CustomerSidebar";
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

const CustomerSalesReportPage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_sale.view") || checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState(getCurrentMonthDates());
    const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(null);
    const [openPrint, setOpenPrint] = useState(false);

    const customerFilter = useMemo(
        () => (selectedCustomer ? { customer_id: selectedCustomer.id } : undefined),
        [selectedCustomer]
    );

    const { data, loading, error } = useGetSalesSummary(
        hasPermission && Boolean(selectedCustomer),
        filters.start_date,
        filters.end_date,
        { ...customerFilter, all: filters.all, order_by: filters.order_by as "asc" | "desc" }
    );

    const report = data?.data;
    const orders = report?.order_list ?? [];
    const isInitialLoading = loading && Boolean(selectedCustomer) && !report;
    const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;

    const summaryCards = useMemo(() => {
        if (!report) return [];
        return [
            {
                key: "total_sales",
                label: "Total Sales",
                value: report.total_sales,
                icon: DollarSign,
            },
            {
                key: "total_paid_amount",
                label: "Paid Amount",
                value: report.total_paid_amount,
                icon: CheckCircle,
            },
            {
                key: "total_due_amount",
                label: "Due Amount",
                value: report.total_due_amount,
                icon: Wallet,
            },
            {
                key: "total_discount_amount",
                label: "Discount Given",
                value: report.total_discount_amount,
                icon: BadgePercent,
            },
            {
                key: "total_extra_discount",
                label: "Extra Discount",
                value: report.total_extra_discount,
                icon: BadgePercent,
            },
            {
                key: "total_vat",
                label: "VAT",
                value: report.total_vat,
                icon: Percent,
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

    return (
        <div className="min-h-screen -mt-20">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex justify-end">
                    <div className="flex flex-col md:flex-row items-end gap-3 w-full lg:w-auto">
                        <div className="flex-1">
                            <DateFilter filters={filters} setFilters={setFilters} mode="from-to" showAll={true} />
                        </div>
                        <SalesCustomerSidebar
                            hasPermission={hasPermission}
                            selectedCustomer={selectedCustomer}
                            onSelect={setSelectedCustomer}
                        />
                    </div>
                </div>

                {!selectedCustomer ? (
                    <div className="bg-white border border-dashed border-orange-200 rounded-lg p-10 text-center text-gray-600">
                        <p className="text-lg font-medium">Select a customer to view sales details.</p>
                        <p className="text-sm mt-2">Use the selector to choose a customer and set the date range.</p>
                    </div>
                ) : isInitialLoading ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-10 text-center text-gray-600">
                        <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                        <p>Fetching sales data for {selectedCustomer.name}...</p>
                    </div>
                ) : error ? (
                    <div className="bg-white border border-red-100 rounded-lg p-6 text-center">
                        <AlertCircle className="mx-auto mb-2 text-red-500" size={32} />
                        <p className="text-red-600 font-medium">{error}</p>
                    </div>
                ) : !report ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                        No sales data available for this selection.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {summaryCards.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {summaryCards.map((card) => {
                                    const Icon = card.icon;
                                    return (
                                        <div
                                            key={card.key}
                                            className="bg-white border border-orange-100 rounded-lg p-5 flex items-center justify-between"
                                        >
                                            <div>
                                                <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                                    {card.label}
                                                </p>
                                                <p className="text-2xl font-semibold text-gray-900">
                                                    {formatCurrency(card.value)}
                                                </p>
                                            </div>
                                            <Icon className="text-orange-600 h-8 w-8" />
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {orders.length > 0 && (
                            <div className="bg-white border border-orange-100 rounded-lg p-6">
                                <div className="mb-4 flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-900">Orders</h2>
                                        <p className="text-sm text-gray-500">
                                            All invoices associated with {selectedCustomer?.name}.
                                        </p>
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
                                        <Button
                                            variant="primary"
                                            onClick={() => setOpenPrint(true)}
                                            disabled={orders.length === 0}
                                        >
                                            Export Orders
                                        </Button>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse text-sm">
                                        <thead>
                                            <tr className="bg-orange-50 text-gray-700">
                                                <th className="p-3 border-b text-left">Invoice</th>
                                                <th className="p-3 border-b text-left">Date</th>
                                                <th className="p-3 border-b text-right">Grand Total</th>
                                                <th className="p-3 border-b text-right">Paid</th>
                                                <th className="p-3 border-b text-right">Due</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map((order) => (
                                                <tr key={order.order_id} className="border-b hover:bg-orange-50/60 transition">
                                                    <td className="font-medium text-gray-900">
                                                        <Link className="p-3 underline" href={`/invoice/list/${order.order_id}?isPrint=true`}>
                                                            {order.invoice_no}
                                                        </Link>
                                                    </td>
                                                    <td className="p-3 text-gray-700">
                                                        {new Date(order.order_date).toLocaleDateString()}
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
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <PrintSalesOrders
                open={openPrint}
                onClose={() => setOpenPrint(false)}
                orders={orders}
                dateRange={dateRangeLabel}
                reportTitle="Customer Sales Orders"
                firstPageQuantity={22}
                otherPageQuantity={30}
                subjectDetails={
                    selectedCustomer
                        ? {
                            title: "Customer Details",
                            fields: [
                                { label: "Name", value: selectedCustomer.name },
                                { label: "Email", value: selectedCustomer.email },
                                { label: "Phone", value: selectedCustomer.phone },
                                { label: "Company", value: selectedCustomer.company_name },
                                { label: "Address", value: selectedCustomer.address },
                            ],
                        }
                        : undefined
                }
            />
        </div>
    );
};

export default CustomerSalesReportPage;

