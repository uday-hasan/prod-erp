"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  DollarSign,
  Layers,
  Loader2,
  Package,
  TrendingUp,
} from "lucide-react";

import DateFilter from "@/components/shared/custom/DateFilter";
import { useGetExpenseReport } from "@/hooks/reports/useGetExpenseReport";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { Button } from "@/components/ui/button";
import { PrintCompanyExpenses } from "@/components/report/PrintCompanyExpenses";
import {
  flattenExpenses,
  getCurrentMonthDates,
  parseNumber,
} from "./_components/utils";
import { useExpenseType, ExpenseType } from "@/hooks/expenses/useExpenseType";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { useInfiniteExpenseTypes } from "@/hooks/expenses/useInfiniteExpenseType";

const ExpenseReportOverviewPage = () => {
  const { checkAccess } = useCheckPermission();
  const hasPermission = checkAccess("report_profit_loss.view");
  const listExpenseType = checkAccess("expense_type.list");

  const [filters, setFilters] = useState({
    ...getCurrentMonthDates(),
    expense_type_id: "-1",
    order_by: "asc",
  });
  const [openCompanyPrint, setOpenCompanyPrint] = useState(false);

  const {
    expenseTypes,
    hasMore,
    loadMore,
    loading: expenseTypeLoading,
    search,
    setSearch,
  } = useInfiniteExpenseTypes({ hasPermission: listExpenseType });

  const { data, loading, error } = useGetExpenseReport(
    hasPermission,
    filters.start_date,
    filters.end_date,
    filters.expense_type_id !== "-1" ? filters.expense_type_id : undefined,
    "",
    filters.all,
    filters.order_by as "asc" | "desc",
  );

  const report = data?.data;
  const companyExpenses = flattenExpenses(report?.company_expense_list);

  const isInitialLoading = loading && !report;

  const summaryCards = useMemo(() => {
    if (!report) {
      return [];
    }

    return [
      // {
      //     key: "total_company_expense",
      //     label: "Company Expenses",
      //     value: parseNumber(report.total_company_expense),
      //     icon: DollarSign,
      //     iconColor: "text-orange-600",
      // },
      // {
      //     key: "total_material_stock_expense",
      //     label: "Material Stock",
      //     value: parseNumber(report.total_material_stock_expense),
      //     icon: Package,
      //     iconColor: "text-amber-600",
      // },
      // {
      //     key: "total_product_stock_expense",
      //     label: "Product Stock",
      //     value: parseNumber(report.total_product_stock_expense),
      //     icon: Layers,
      //     iconColor: "text-indigo-600",
      // },
      {
        key: "total_expense",
        label: "Total Expense",
        value: parseNumber(report.total_expense),
        icon: TrendingUp,
        iconColor: "text-emerald-600",
      },
    ];
  }, [report]);

  if (!hasPermission) {
    return (
      <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You do not have permission to view expense reports.
          </p>
        </div>
      </div>
    );
  }

  if (isInitialLoading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2
            className="animate-spin text-orange-500 mx-auto mb-4"
            size={48}
          />
          <p className="text-gray-600">Loading expense report...</p>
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
          <p className="text-gray-600">
            {error || "Failed to load expense report"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 -mt-20">
      <div className="flex justify-end">
        <div className="flex flex-col sm:flex-row items-end gap-3">
          {listExpenseType && expenseTypes && expenseTypes.length > 0 && (
            <div className="w-full sm:w-[200px]">
              <span className="pb-2">Expense Type</span>
              <CustomSelect
                placeholder="Select Expense Type"
                onSearchChange={setSearch}
                hasMore={hasMore}
                loading={expenseTypeLoading}
                onLoadMore={loadMore}
                minSearchLength={2}
                value={filters.expense_type_id}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, expense_type_id: e }));
                }}
                options={[
                  { value: "-1", label: "All" },
                  ...expenseTypes.map((item: ExpenseType) => ({
                    value: item.id.toString(),
                    label: item.name,
                  })),
                ]}
              />
            </div>
          )}
          <DateFilter
            filters={filters}
            setFilters={setFilters}
            mode="from-to"
            showAll={true}
          />
        </div>
      </div>

      {summaryCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {summaryCards.map((card) => {
            const Icon = card.icon;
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
                    <p className="text-2xl font-semibold text-gray-900">
                      {formatCurrency(card.value)}
                    </p>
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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Company Expenses
            </h2>
            <p className="text-sm text-gray-500">
              {filters.all === 1
                ? "All Expenses"
                : `Expenses recorded between ${filters.start_date} and ${filters.end_date}`}
            </p>
          </div>
          <div className="flex gap-2">
            <div>
              <CustomBasicSelect
                data={[
                  {
                    label: "Oldest first",
                    value: "asc",
                  },
                  {
                    label: "Newest first",
                    value: "desc",
                  },
                ]}
                onChange={(value) =>
                  setFilters({ ...filters, order_by: value })
                }
                value={filters.order_by}
              />
            </div>
            <Button
              variant="primary"
              onClick={() => setOpenCompanyPrint(true)}
              disabled={companyExpenses.length === 0}
            >
              Print Expenses
            </Button>
          </div>
        </div>

        {companyExpenses.length > 0 ? (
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
                {companyExpenses.map((expense, idx) => (
                  <tr
                    key={`${expense.id}-${idx}`}
                    className="border-b hover:bg-orange-50/70 transition"
                  >
                    <td className="p-3 text-gray-700">
                      {new Date(expense.expense_date).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-gray-700">
                      {expense.expense_type_name}
                    </td>
                    <td className="p-3 text-gray-700">
                      {expense.description || "-"}
                    </td>
                    <td className="p-3 text-right text-gray-900 font-semibold">
                      {formatCurrency(parseNumber(expense.amount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No company expense data for this range.
          </p>
        )}
      </div>

      <PrintCompanyExpenses
        open={openCompanyPrint}
        onClose={() => setOpenCompanyPrint(false)}
        expenses={companyExpenses}
        dateRange={`${filters.start_date} to ${filters.end_date}`}
      />
    </div>
  );
};

export default ExpenseReportOverviewPage;
