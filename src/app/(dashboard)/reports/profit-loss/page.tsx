"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useGetProfitLoss } from "@/hooks/reports/useGetProfitLoss";
import useCheckPermission from "@/hooks/useCheckPermission";
import DateFilter from "@/components/shared/custom/DateFilter";
import {
  PrintProfitLoss,
  ProfitLossSection,
} from "@/components/report/PrintProfitLoss";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/fotmatCurrency";
import TopProfitableProductsChart from "@/components/report/TopProfitableProductsChart";
import {
  Loader2,
  DollarSign,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  Percent,
  Package,
  BadgePercent,
  Sparkles,
  Activity,
  Building2,
  ArrowDownRight,
} from "lucide-react";
import Link from "next/link";

const ProfitLossPage = () => {
  const { checkAccess } = useCheckPermission();
  const hasPermission = checkAccess("report_profit_loss.view");

  // Get current month dates as default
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
    };
  };

  const [filters, setFilters] = useState(getCurrentMonthDates());
  const [openPrint, setOpenPrint] = useState(false);
  const [printSection, setPrintSection] = useState<ProfitLossSection | null>(
    null
  );

  const { data, loading, error } = useGetProfitLoss(
    hasPermission,
    filters.start_date,
    filters.end_date,
    "",
    filters.all
  );

  const profitLoss = data?.data;
  const isInitialLoading = loading && !profitLoss;
  const isRefetching = loading && Boolean(profitLoss);

  const defaultTab = useMemo<ProfitLossSection>(() => {
    if (profitLoss?.order_list?.length) return "orders";
    if (profitLoss?.expense_list?.length) return "expenses";
    if (profitLoss?.product_expense_list?.length) return "productExpenses";
    return "orders";
  }, [profitLoss]);

  const summaryCards = useMemo(() => {
    if (!profitLoss) {
      return [];
    }

    const netPositive = profitLoss.net_profit >= 0;

    return [
      {
        key: "total_sales",
        label: "Total Sales",
        value: Math.abs(profitLoss.total_sales),
        valueClass: profitLoss.total_sales < 0 ? "text-red-600" : "",
        icon: DollarSign,
        iconBg: "bg-orange-50",
        iconColor: "text-orange-600",
      },
      // {
      //     key: "total_vat",
      //     label: "Total VAT",
      //     value: Math.abs(profitLoss.total_vat),
      //     valueClass: profitLoss.total_vat < 0 ? "text-red-600" : "",
      //     icon: Percent,
      //     iconBg: "bg-blue-50",
      //     iconColor: "text-blue-600",
      // },
      {
        key: "total_expenses",
        label: "Company Expenses",
        value: profitLoss?.total_expenses,
        valueClass: "",
        icon: TrendingDown,
        iconBg: "bg-rose-50",
        iconColor: "text-rose-600",
      },
      // {
      //     key: "total_product_expense",
      //     label: "Product Expenses",
      //     value: Math.abs(profitLoss.total_product_expense),
      //     valueClass: profitLoss.total_product_expense < 0 ? "text-red-600" : "",
      //     icon: Package,
      //     iconBg: "bg-amber-50",
      //     iconColor: "text-amber-600",
      // },
      // {
      //     key: "total_due_amount",
      //     label: "Total Due",
      //     value: Math.abs(profitLoss.total_due_amount),
      //     valueClass: profitLoss.total_due_amount < 0 ? "text-red-600" : "",
      //     icon: AlertCircle,
      //     iconBg: "bg-yellow-50",
      //     iconColor: "text-yellow-600",
      // },
      // {
      //     key: "total_discount_amount",
      //     label: "Total Discount",
      //     value: Math.abs(profitLoss.total_discount_amount),
      //     valueClass: profitLoss.total_discount_amount < 0 ? "text-red-600" : "",
      //     icon: BadgePercent,
      //     iconBg: "bg-indigo-50",
      //     iconColor: "text-indigo-600",
      // },
      // {
      //     key: "total_extra_discount",
      //     label: "Extra Discount",
      //     value: Math.abs(profitLoss.total_extra_discount),
      //     valueClass: profitLoss.total_extra_discount < 0 ? "text-red-600" : "",
      //     icon: Sparkles,
      //     iconBg: "bg-purple-50",
      //     iconColor: "text-purple-600",
      // },
      {
        key: "profit",
        label: "Sales Profit/Loss",
        value: Math.abs(profitLoss.profit),
        valueClass: profitLoss.profit < 0 ? "text-red-600" : "",
        icon: TrendingUp,
        iconBg: "bg-emerald-50",
        iconColor: "text-emerald-600",
      },
      {
        key: "net_profit",
        label: "Company Profit/Loss",
        value: Math.abs(profitLoss.net_profit),
        valueClass:
          profitLoss.net_profit < 0 ? "text-red-600" : "text-green-600",
        icon: Activity,
        iconBg: netPositive ? "bg-green-50" : "bg-red-50",
        iconColor: netPositive ? "text-green-600" : "text-red-600",
        borderClass: netPositive
          ? "border-green-200 hover:border-green-300"
          : "border-red-200 hover:border-red-300",
      },
      // {
      //     key: "company_profit",
      //     label: "Company Profit",
      //     value: Math.abs(profitLoss.company_profit),
      //     valueClass: profitLoss.company_profit < 0 ? "text-red-600" : "",
      //     icon: Building2,
      //     iconBg: "bg-cyan-50",
      //     iconColor: "text-cyan-600",
      // },
      // {
      //     key: "company_loss",
      //     label: "Company Loss",
      //     value: Math.abs(profitLoss.company_loss),
      //     valueClass: profitLoss.company_loss < 0 ? "text-red-600" : "",
      //     icon: ArrowDownRight,
      //     iconBg: "bg-red-50",
      //     iconColor: "text-red-500",
      // },
    ];
  }, [profitLoss]);

  const [activeTab, setActiveTab] = useState<ProfitLossSection>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const handlePrint = (section: ProfitLossSection) => {
    setPrintSection(section);
    setOpenPrint(true);
  };

  const handleClosePrint = () => {
    setOpenPrint(false);
    setPrintSection(null);
  };

  if (!hasPermission) {
    return (
      <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You don't have permission to view this report.
          </p>
        </div>
      </div>
    );
  }

  if (isInitialLoading) {
    return (
      <div className="min-h-screen  p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2
            className="animate-spin text-orange-500 mx-auto mb-4"
            size={48}
          />
          <p className="text-gray-600">Loading profit & loss report...</p>
        </div>
      </div>
    );
  }

  if (error || !profitLoss) {
    return (
      <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600">{error || "Failed to load report"}</p>
        </div>
      </div>
    );
  }

  const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;

  return (
    <div className=" ">
      <div className="max-w-7xl mx-auto -mt-20">
        {/* Header & Date Filter */}
        <div className="mb-6 flex justify-end">
          <div className=" flex justify-end">
            <DateFilter
              filters={filters}
              setFilters={setFilters}
              mode="from-to"
              showAll={true}
            />
          </div>
        </div>

        {/* Summary Cards */}
        {summaryCards.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4  gap-3 mb-6">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.key}
                  className={`bg-white rounded-lg p-4 border transition text-sm ${
                    card.borderClass ||
                    "border-orange-100 hover:border-orange-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-1">
                        {card.label}
                      </p>
                      <p
                        className={`text-xl font-semibold text-gray-900 ${
                          card.valueClass || ""
                        }`}
                      >
                        {formatCurrency(card.value)}
                      </p>
                    </div>
                    {Icon && (
                      <div
                        className={`p-2 rounded-full ${
                          card.iconBg || "bg-orange-50"
                        }`}
                      >
                        <Icon
                          className={card.iconColor || "text-orange-500"}
                          size={20}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Top Profitable Products Chart */}
        {profitLoss?.top_profitable_products?.top_profitable_products &&
          profitLoss.top_profitable_products.top_profitable_products.length >
            0 && (
            <div className="mb-6">
              <TopProfitableProductsChart
                products={Array.from({ length: 1 }).flatMap(
                  () =>
                    profitLoss?.top_profitable_products
                      ?.top_profitable_products || []
                )}
              />
            </div>
          )}

        {/* Data Tabs  hidden*/}
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as ProfitLossSection)}
          className="space-y-6"
        >
          <TabsList className="bg-orange-50/70 hidden border border-orange-200 rounded-full p-1 flex-wrap gap-2">
            <TabsTrigger
              value="orders"
              className="text-orange-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md px-4 py-2 transition-colors"
            >
              Orders ({profitLoss.order_list?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger
              value="expenses"
              className="text-orange-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md px-4 py-2 transition-colors"
            >
              Expenses ({profitLoss.expense_list?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger
              value="productExpenses"
              className="text-orange-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md px-4 py-2 transition-colors"
            >
              Product Expenses ({profitLoss.product_expense_list?.length ?? 0})
            </TabsTrigger>
          </TabsList>

          {/* <TabsContent value="orders">
                        <div className="bg-white rounded-lg border-2 border-orange-100 p-6">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="text-xl font-semibold text-gray-900">Orders</h2>
                                <Button
                                    variant="primary"
                                    onClick={() => handlePrint("orders")}
                                    disabled={!profitLoss.order_list || profitLoss.order_list.length === 0}
                                >
                                    Print Orders
                                </Button>
                            </div>
                            {profitLoss.order_list && profitLoss.order_list.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse">
                                        <thead>
                                            <tr className="bg-orange-50 text-left text-gray-700">
                                                <th className="p-3 border-b">Invoice No</th>
                                                <th className="p-3 border-b">Date</th>
                                                <th className="p-3 border-b text-right">Grand Total</th>
                                                <th className="p-3 border-b text-right">Paid</th>
                                                <th className="p-3 border-b text-right">Due</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {profitLoss.order_list.map((order) => (
                                                <tr key={order.order_id} className="hover:bg-orange-50 transition border-b">
                                                    <td className="p-3 text-gray-700 font-medium">
                                                        <Link className="p-3 underline" href={`/invoice/list/${order.order_id}?isPrint=true`}>
                                                            {order.invoice_no}
                                                        </Link>
                                                    </td>
                                                    <td className="p-3 text-gray-700">
                                                        {new Date(order.order_date).toLocaleDateString()}
                                                    </td>
                                                    <td className="p-3 text-gray-700 text-right">
                                                        {formatCurrency(order.grand_total)}
                                                    </td>
                                                    <td className="p-3 text-gray-700 text-right">
                                                        {formatCurrency(order.paid_amount)}
                                                    </td>
                                                    <td className="p-3 text-gray-700 text-right">
                                                        {formatCurrency(order.due_amount)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm">No order data available for this period.</p>
                            )}
                        </div>
                    </TabsContent> */}

          <TabsContent value="expenses">
            <div className="bg-white rounded-lg border-2 border-orange-100 p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-gray-900">
                  Expenses
                </h2>
                <Button
                  variant="outline"
                  onClick={() => handlePrint("expenses")}
                  disabled={
                    !profitLoss.expense_list ||
                    profitLoss.expense_list.length === 0
                  }
                >
                  Print Expenses
                </Button>
              </div>
              {profitLoss.expense_list && profitLoss.expense_list.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-orange-50 text-left text-gray-700">
                        <th className="p-3 border-b">Date</th>
                        <th className="p-3 border-b">Type</th>
                        <th className="p-3 border-b">Description</th>
                        <th className="p-3 border-b text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profitLoss.expense_list.map((group, groupIdx) =>
                        group.map((expense, idx) => (
                          <tr
                            key={`${groupIdx}-${idx}`}
                            className="hover:bg-orange-50 transition border-b"
                          >
                            <td className="p-3 text-gray-700">
                              {new Date(
                                expense.expense_date
                              ).toLocaleDateString()}
                            </td>
                            <td className="p-3 text-gray-700">
                              {expense.expense_type_name}
                            </td>
                            <td className="p-3 text-gray-700">
                              {expense.description}
                            </td>
                            <td className="p-3 text-gray-700 text-right font-medium">
                              {formatCurrency(parseFloat(expense.amount))}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  No expense data available for this period.
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="productExpenses">
            <div className="bg-white rounded-lg border-2 border-orange-100 p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-gray-900">
                  Product Expenses
                </h2>
                <Button
                  variant="outline"
                  onClick={() => handlePrint("productExpenses")}
                  disabled={
                    !profitLoss.product_expense_list ||
                    profitLoss.product_expense_list.length === 0
                  }
                >
                  Print Product Expenses
                </Button>
              </div>
              {profitLoss.product_expense_list &&
              profitLoss.product_expense_list.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-orange-50 text-left text-gray-700">
                        <th className="p-3 border-b">Product Name</th>
                        <th className="p-3 border-b">Batch No</th>
                        <th className="p-3 border-b text-right">Quantity</th>
                        <th className="p-3 border-b text-right">
                          Purchase Price
                        </th>
                        <th className="p-3 border-b text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profitLoss.product_expense_list.map((item, idx) => (
                        <tr
                          key={idx}
                          className="hover:bg-orange-50 transition border-b"
                        >
                          <td className="p-3 text-gray-700">
                            {item.product_name}
                          </td>
                          <td className="p-3 text-gray-700">
                            {item.batch_no || "-"}
                          </td>
                          <td className="p-3 text-gray-700 text-right">
                            {item.quantity}
                          </td>
                          <td className="p-3 text-gray-700 text-right">
                            {formatCurrency(parseFloat(item.purchase_price))}
                          </td>
                          <td className="p-3 text-gray-700 text-right font-medium">
                            {formatCurrency(item.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  No product expense data available for this period.
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Print Component */}
        <PrintProfitLoss
          open={openPrint}
          onClose={handleClosePrint}
          data={profitLoss}
          dateRange={dateRangeLabel}
          section={printSection}
        />
      </div>
    </div>
  );
};

export default ProfitLossPage;
