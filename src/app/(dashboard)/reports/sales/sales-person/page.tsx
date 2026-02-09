"use client";

import { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    BadgePercent,
    CheckCircle,
    DollarSign,
    Loader2,
    Percent,
    UserCircle,
    Wallet,
} from "lucide-react";

import DateFilter from "@/components/shared/custom/DateFilter";
import { Button } from "@/components/ui/button";
import PrintSalesOrders from "@/components/report/PrintSalesOrders";
import { IStaff } from "@/hooks/human-resource/useStaff";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useGetSalesSummary } from "@/hooks/reports/useGetSalesSummary";
import { formatCurrency } from "@/lib/fotmatCurrency";

import SalesPersonSidebar from "../_components/SalesPersonSidebar";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { STAFF_LIST_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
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

const SalesPersonReportPage = () => {
    const params = useSearchParams();
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_sale.view") || checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState(getCurrentMonthDates());
    const [selectedSalesPerson, setSelectedSalesPerson] = useState<IStaff | null>(null);
    const [openPrint, setOpenPrint] = useState(false);

    const salesPersonFilter = useMemo(
        () => (selectedSalesPerson ? { sales_person_id: selectedSalesPerson.id } : undefined),
        [selectedSalesPerson]
    );

    const { data, loading, error } = useGetSalesSummary(
        hasPermission && Boolean(selectedSalesPerson),
        filters.start_date,
        filters.end_date,
        { ...salesPersonFilter, all: filters.all, order_by: filters.order_by as "asc" | "desc" }
    );

    const report = data?.data;
    const orders = report?.order_list ?? [];
    const isInitialLoading = loading && Boolean(selectedSalesPerson) && !report;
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
                label: "Discount",
                value: report.total_discount_amount,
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
    const { token } = useSelector((state: RootState) => state.user)

    useEffect(() => {
        const salesPersonId = params.get("sales_person");
        if (salesPersonId) {
            (async () => {
                try {
                    const response = await fetch(`${STAFF_LIST_API}/${salesPersonId}`, {
                        method: "GET",
                        headers: {
                            "content-type": "application/json",
                            Accept: "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    });
                    const result = await response.json();
                    if (result.success) {
                        setSelectedSalesPerson(result.data);

                    } else {

                    }
                } catch (error) {
                    console.log(error);
                }
            })()
        }
    }, [params]);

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
                        <SalesPersonSidebar
                            hasPermission={hasPermission}
                            selectedSalesPerson={selectedSalesPerson}
                            onSelect={setSelectedSalesPerson}
                        />
                    </div>
                </div>

                {!selectedSalesPerson ? (
                    <div className="bg-white border border-dashed border-orange-200 rounded-lg p-10 text-center text-gray-600">
                        <p className="text-lg font-medium">Select a sales person to review performance.</p>
                        <p className="text-sm mt-2">Use the selector to choose a team member and set the date range.</p>
                    </div>
                ) : isInitialLoading ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-10 text-center text-gray-600">
                        <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                        <p>Fetching sales data for {selectedSalesPerson.name}...</p>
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
                                            Sales handled by {selectedSalesPerson?.name}.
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
                                                <th className="p-3 border-b text-center">Customer</th>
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
                                                    <td className="p-3 text-gray-700">
                                                        <div className="text-left">
                                                            <div className="font-medium text-gray-900">{order.customer?.name || 'N/A'}</div>
                                                            <div className="text-xs text-gray-600 mt-0.5">
                                                                {order.customer?.phone || 'N/A'}
                                                            </div>
                                                            {order.customer?.email && (
                                                                <div className="text-xs text-gray-500 mt-0.5">
                                                                    {order.customer.email}
                                                                </div>
                                                            )}
                                                        </div>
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
                reportTitle="Sales Person Orders"
                firstPageQuantity={10}
                otherPageQuantity={15}
                landscape
                subjectDetails={
                    selectedSalesPerson
                        ? {
                            title: "Sales Person",
                            fields: [
                                { label: "Name", value: selectedSalesPerson.name },
                                { label: "Email", value: selectedSalesPerson.email },
                                { label: "Phone", value: selectedSalesPerson.phone },
                            ],
                        }
                        : undefined
                }
            />
        </div>
    );
};

export default SalesPersonReportPage;


