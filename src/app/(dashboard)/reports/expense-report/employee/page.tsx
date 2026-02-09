"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, BarChart3, ListChecks, Loader2, TrendingUp, Wallet } from "lucide-react";
import { useSearchParams } from "next/navigation";

import DateFilter from "@/components/shared/custom/DateFilter";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useGetEmployeeExpense } from "@/hooks/reports/useGetEmployeeExpense";
import { IStaff } from "@/hooks/human-resource/useStaff";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { getCurrentMonthDates, parseNumber } from "../_components/utils";
import StaffSidebar from "../_components/StaffSidebar";
import { Button } from "@/components/ui/button";
import { PrintEmployeeExpenses } from "@/components/report/PrintEmployeeExpenses";
import { useStaff } from "@/hooks/human-resource/useStaff";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

const EmployeeExpensePage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_profit_loss.view");
    const searchParams = useSearchParams();
    const employeeIdFromUrl = searchParams.get("employeeid");

    const [filters, setFilters] = useState({ ...getCurrentMonthDates(), order_by: "asc" });
    const [selectedStaff, setSelectedStaff] = useState<IStaff | null>(null);
    const [openPrint, setOpenPrint] = useState(false);

    // Fetch staff list to find the employee from URL
    const { data: staffList } = useStaff({ hasPermission });

    const { data, loading, error } = useGetEmployeeExpense(
        hasPermission,
        selectedStaff?.id,
        filters.start_date,
        filters.end_date,
        "",
        filters.all,
        filters.order_by as "asc" | "desc"
    );

    // Auto-select staff from URL parameter
    useEffect(() => {
        if (employeeIdFromUrl && staffList && staffList.length > 0 && !selectedStaff) {
            const staffFromUrl = staffList.find(
                (staff) => staff.id === parseInt(employeeIdFromUrl)
            );
            if (staffFromUrl) {
                setSelectedStaff(staffFromUrl);
            }
        }
    }, [employeeIdFromUrl, staffList, selectedStaff]);

    const report = data?.data;
    const expenses = report?.employee_expense_list ?? [];

    const groupedExpenses = useMemo(() => {
        const map = new Map<
            string,
            { name: string; total: number; count: number; latestDate: string | null }
        >();

        expenses.forEach((expense) => {
            const key = expense.expense_type?.name || "Uncategorized";
            const current = map.get(key) ?? { name: key, total: 0, count: 0, latestDate: null };
            current.total += parseNumber(expense.amount);
            current.count += 1;
            if (!current.latestDate || new Date(expense.expense_date) > new Date(current.latestDate)) {
                current.latestDate = expense.expense_date;
            }
            map.set(key, current);
        });

        return Array.from(map.values()).sort((a, b) => b.total - a.total);
    }, [expenses]);

    const totalAmount =
        report?.total_employee_expense ?? groupedExpenses.reduce((sum, item) => sum + item.total, 0);
    const totalEntries = expenses.length;
    const avgPerEntry = totalEntries ? totalAmount / totalEntries : 0;
    const latestExpenseDate = expenses.reduce<string | null>((latest, expense) => {
        if (!expense.expense_date) return latest;
        if (!latest) return expense.expense_date;
        return new Date(expense.expense_date) > new Date(latest) ? expense.expense_date : latest;
    }, null);
    const latestExpenseLabel = latestExpenseDate
        ? new Date(latestExpenseDate).toLocaleDateString()
        : "N/A";
    const isInitialLoading = loading && Boolean(selectedStaff) && !report;
    const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;

    if (!hasPermission) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600">You do not have permission to view expense reports.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 -mt-20">
            <div className="flex justify-end">
                <div className="flex flex-col md:flex-row items-end gap-3 w-full lg:w-auto">
                    <div className="flex-1 w-full">
                        <DateFilter filters={filters} setFilters={setFilters} mode="from-to" showAll={true} />
                    </div>
                    <StaffSidebar
                        hasPermission={hasPermission}
                        selectedStaff={selectedStaff}
                        onSelect={setSelectedStaff}
                        label="Select Staff"
                    />
                </div>
            </div>

            {!selectedStaff ? (
                <div className="bg-white border border-dashed border-orange-200 rounded-lg p-10 text-center text-gray-600">
                    <p className="text-lg font-medium">Select a staff member to view their expenses.</p>
                    <p className="text-sm mt-2">Use the selector to choose a staff member and adjust the date range.</p>
                </div>
            ) : isInitialLoading ? (
                <div className="bg-white border border-orange-100 rounded-lg p-10 text-center text-gray-600">
                    <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                    <p>Fetching expense data for {selectedStaff.name}...</p>
                </div>
            ) : error ? (
                <div className="bg-white border border-red-100 rounded-lg p-6 text-center">
                    <AlertCircle className="mx-auto mb-2 text-red-500" size={32} />
                    <p className="text-red-600 font-medium">{error}</p>
                </div>
            ) : !report ? (
                <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                    No expense data available for this selection.
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="bg-white rounded-lg p-4 border border-orange-100 hover:border-orange-300 transition">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                        Total Expense
                                    </p>
                                    <p className="text-xl font-semibold text-gray-900">
                                        {formatCurrency(totalAmount)}
                                    </p>
                                </div>
                                <div className="p-2 rounded-full bg-green-50">
                                    <Wallet className="text-green-600" size={20} />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-orange-100 hover:border-orange-300 transition">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                        Entries
                                    </p>
                                    <p className="text-3xl font-semibold text-gray-900">
                                        {totalEntries.toLocaleString()}
                                    </p>
                                </div>
                                <div className="p-2 rounded-full bg-blue-50">
                                    <ListChecks className="text-blue-600" size={20} />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-orange-100 hover:border-orange-300 transition">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                        Avg / Entry
                                    </p>
                                    <p className="text-xl font-semibold text-gray-900">
                                        {formatCurrency(avgPerEntry)}
                                    </p>
                                </div>
                                <div className="p-2 rounded-full bg-purple-50">
                                    <BarChart3 className="text-purple-600" size={20} />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-orange-100 hover:border-orange-300 transition">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                        Latest Expense
                                    </p>
                                    <p className="text-xl font-semibold text-gray-900">{latestExpenseLabel}</p>
                                </div>
                                <div className="p-2 rounded-full bg-orange-50">
                                    <TrendingUp className="text-orange-600" size={20} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border-2 border-orange-100 p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Expense Type Breakdown</h2>
                                <p className="text-sm text-gray-500">
                                    Detailed view of expenses for {selectedStaff.name}.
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
                                    disabled={expenses.length === 0}
                                    onClick={() => setOpenPrint(true)}
                                >
                                    Print Expenses
                                </Button>
                            </div>
                        </div>

                        {groupedExpenses.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-orange-50 text-gray-700">
                                            <th className="p-3 border-b text-left">Expense Type</th>
                                            <th className="p-3 border-b text-center">Entries</th>
                                            <th className="p-3 border-b text-right">Total Amount</th>
                                            <th className="p-3 border-b text-left">Last Expense</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {groupedExpenses.map((item) => (
                                            <tr key={item.name} className="border-b hover:bg-orange-50/70 transition">
                                                <td className="p-3 text-gray-900 font-medium">{item.name}</td>
                                                <td className="p-3 text-center text-gray-700">{item.count}</td>
                                                <td className="p-3 text-right text-gray-900 font-semibold">
                                                    {formatCurrency(item.total)}
                                                </td>
                                                <td className="p-3 text-gray-700">
                                                    {item.latestDate ? new Date(item.latestDate).toLocaleDateString() : "-"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                No expense data available for {selectedStaff.name} in this period.
                            </p>
                        )}
                    </div>

                    <div className="bg-white rounded-lg border border-orange-100 p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Expense Entries</h2>
                        {expenses.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-orange-50 text-gray-700">
                                            <th className="p-3 border-b text-left">Date</th>
                                            <th className="p-3 border-b text-left">Type</th>
                                            <th className="p-3 border-b text-left">Description</th>
                                            <th className="p-3 border-b text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {expenses.map((expense) => (
                                            <tr key={expense.id} className="border-b hover:bg-orange-50/70 transition">
                                                <td className="p-3 text-gray-700">
                                                    {new Date(expense.expense_date).toLocaleDateString()}
                                                </td>
                                                <td className="p-3 text-gray-700">{expense.expense_type?.name || "-"}</td>
                                                <td className="p-3 text-gray-700">{expense.description || "-"}</td>
                                                <td className="p-3 text-right text-gray-900 font-semibold">
                                                    {formatCurrency(expense.amount)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">
                                No detailed expense entries available for {selectedStaff.name}.
                            </p>
                        )}
                    </div>
                </div>
            )}
            <PrintEmployeeExpenses
                open={openPrint}
                onClose={() => setOpenPrint(false)}
                expenses={selectedStaff ? expenses : []}
                dateRange={dateRangeLabel}
                staff={selectedStaff ?? undefined}
            />
        </div>
    );
};

export default EmployeeExpensePage;


