"use client";

import { useMemo, useState } from "react";
import { Loader2, AlertCircle, DollarSign, TrendingDown, Activity, Percent, BadgePercent, Wallet } from "lucide-react";
import DateFilter from "@/components/shared/custom/DateFilter";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useGetProfitLoss } from "@/hooks/reports/useGetProfitLoss";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { IStaff } from "@/hooks/human-resource/useStaff";
import SalesPersonReportSidebar from "../_components/SalesPersonReportSidebar";
import { Button } from "@/components/ui/button";
import PrintProfitLossOrders from "@/components/report/PrintProfitLossOrders";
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

const SalesPersonProfitLossPage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState(getCurrentMonthDates());
    const [selectedSalesPerson, setSelectedSalesPerson] = useState<IStaff | null>(null);
    const [openPrint, setOpenPrint] = useState(false);

    const { data, loading, error } = useGetProfitLoss(
        hasPermission && Boolean(selectedSalesPerson),
        filters.start_date,
        filters.end_date,
        selectedSalesPerson ? `sales-person/${selectedSalesPerson.id}` : undefined,
        filters.all,
        filters.order_by as "asc" | "desc"
    );

    const profitLoss = data?.data;
    const isInitialLoading = loading && Boolean(selectedSalesPerson) && !profitLoss;
    const isRefetching = loading && Boolean(profitLoss);
    const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;

    const summaryCards = useMemo(() => {
        if (!profitLoss) return [];
        const netPositive = profitLoss.net_profit >= 0;
        const dueAmount = profitLoss.total_due_amount ?? profitLoss.total_due ?? 0;
        return [
            {
                key: "total_sales",
                label: "Total Sales",
                value: profitLoss.total_sales,
                icon: DollarSign,
                color: "text-orange-600",
            },
            {
                key: "total_vat",
                label: "Total VAT",
                value: profitLoss.total_vat,
                icon: Percent,
                color: "text-blue-600",
            },
            {
                key: "total_expenses",
                label: "Total Expenses",
                value: parseFloat(profitLoss.total_expenses),
                icon: TrendingDown,
                color: "text-rose-600",
            },
            {
                key: "total_discount_amount",
                label: "Discount Given",
                value: profitLoss.total_discount_amount,
                icon: BadgePercent,
                color: "text-indigo-600",
            },
            {
                key: "total_due_amount",
                label: "Due Amount",
                value: dueAmount,
                icon: Wallet,
                color: "text-yellow-600",
            },
            {
                key: "net_profit",
                label: "Net Profit/Loss",
                value: profitLoss.net_profit,
                icon: Activity,
                color: netPositive ? "text-green-600" : "text-red-600",
                valueClass: netPositive ? "text-green-600" : "text-red-600",
            },
        ];
    }, [profitLoss]);

    const handlePrint = () => {
        setOpenPrint(true);
    };

    const handleClosePrint = () => {
        setOpenPrint(false);
    };

    if (!hasPermission) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center bg-white border border-orange-100 rounded-lg p-10">
                    <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600">You do not have permission to view this report.</p>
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
                        <SalesPersonReportSidebar
                            hasPermission={hasPermission}
                            selectedSalesPerson={selectedSalesPerson}
                            onSelect={(staff) => setSelectedSalesPerson(staff)}
                        />
                    </div>
                </div>

                {!selectedSalesPerson ? (
                    <div className="bg-white border border-dashed border-orange-200 rounded-lg p-10 text-center text-gray-600">
                        <p className="text-lg font-medium">Select a sales person to view profit &amp; loss data.</p>
                        <p className="text-sm mt-2">Use the filter panel to pick a sales person and set the date range.</p>
                    </div>
                ) : isInitialLoading ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-10 text-center text-gray-600">
                        <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                        <p>Fetching profit &amp; loss data for {selectedSalesPerson.name}...</p>
                    </div>
                ) : error ? (
                    <div className="bg-white border border-red-100 rounded-lg p-6 text-center">
                        <AlertCircle className="mx-auto mb-2 text-red-500" size={32} />
                        <p className="text-red-600 font-medium">{error}</p>
                    </div>
                ) : !profitLoss ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                        No profit &amp; loss data available for this selection.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {summaryCards.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-4">
                                {summaryCards.map((card) => {
                                    const Icon = card.icon;
                                    return (
                                        <div key={card.key} className="bg-white border border-orange-100 rounded-lg p-5 flex items-center justify-between">
                                            <div>
                                                <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">{card.label}</p>
                                                <p className={`text-2xl font-semibold text-gray-900 ${card.valueClass || ""}`}>
                                                    {formatCurrency(card.value)}
                                                </p>
                                            </div>
                                            <Icon className={`${card.color} h-8 w-8`} />
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {profitLoss.order_list && profitLoss.order_list.length > 0 && (
                            <div className="bg-white border border-orange-100 rounded-lg p-6">
                                <div className="mb-4 flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-900">Orders</h2>
                                        <p className="text-sm text-gray-500">
                                            Orders associated with {selectedSalesPerson?.name}.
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
                                        <Button variant="primary" onClick={handlePrint}>
                                            Print Orders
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
                                            {profitLoss.order_list.map((order) => (
                                                <tr key={order.order_id} className="border-b hover:bg-orange-50/60 transition">
                                                    <td className="p-3 font-medium text-gray-900">{order.invoice_no}</td>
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

                        <PrintProfitLossOrders
                            open={openPrint}
                            printFor="sales-person"
                            onClose={handleClosePrint}
                            orders={profitLoss.order_list || []}
                            dateRange={dateRangeLabel}
                            reportTitle="Sales Person Profit & Loss - Orders"
                            firstPageQuantity={22}
                            otherPageQuantity={25}
                            subjectDetails={
                                selectedSalesPerson
                                    ? {
                                        title: "Sales Person Information",
                                        fields: [
                                            { label: "Name", value: selectedSalesPerson.name },
                                            { label: "Email", value: selectedSalesPerson.email },
                                            { label: "Phone", value: selectedSalesPerson.phone },
                                            { label: "Department", value: selectedSalesPerson.departments?.[0]?.name },
                                        ],
                                    }
                                    : undefined
                            }
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesPersonProfitLossPage;