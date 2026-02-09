
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { ICustomer, useCustomers } from "@/hooks/useCustomers";
import {
  StatusData,
  useSalesReport,
  DailySalesData,
} from "@/hooks/reports/useSalesReport";
import DailyTrends from "@/components/report/DailyTrends";
import TopProducts from "@/components/report/TopProducts";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import {
  DollarSign,
  ShoppingCart,
  CheckCircle,
  Clock,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import MonthSelectModal, { MONTHS } from "../shared/MonthSelectModal";
import { Button } from "../ui/button";
import {
  getMonthDateRange,
  useCustomerStatement,
} from "@/hooks/reports/useCustomerStatement";
import { PrintCustomerStatement } from "./PrintCustomerStatement";

type TabType = "overview" | "trends" | "products" | "statement";

// ... (Keep StatCard and ChartTooltip components as they are) ...
const StatCard: React.FC<{
  icon: React.ElementType;
  title: string;
  value: string | number;
  subtitle?: string;
}> = ({ icon: Icon, title, value, subtitle }) => (
  <div className="bg-white rounded-lg p-5 border-2 border-orange-100 hover:border-orange-300 transition">
    <div className="flex items-start justify-between">
      <div>
        <div className="flex items-center gap-2 text-orange-600 mb-2">
          <Icon size={18} />
          <span className="text-sm font-medium">{title}</span>
        </div>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        {subtitle && (
          <div className="text-sm text-gray-500 mt-1">{subtitle}</div>
        )}
      </div>
    </div>
  </div>
);

const ChartTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border-2 border-orange-200 p-3 rounded shadow">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      {payload.map((p: any, idx: number) => (
        <div key={idx} className="text-sm text-gray-800">
          <span
            className="inline-block w-2 h-2 mr-2"
            style={{ background: p.color }}
          />
          {p.name}:{" "}
          <span className="font-medium">
            {Number(p.value).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function CustomerSalesReport({
  title = "Sales Report",
  customerId,
}: {
  title?: string;
  customerId?: string;
}) {
  const [openMonth, setOpenMonth] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(
    `${new Date().getFullYear()}-${new Date().getMonth() + 1}`
  );
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  const { data: customersData } = useCustomers({ hasPermission: true });
  const customers = customersData ?? [];
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(
    null
  );

  useEffect(() => {
    const find = customers.find((c) => Number(c.id) === Number(customerId));
    setSelectedCustomer(find ? find : null);
  }, [customers, customerId]);

  const {
    data: reportData,
    loading,
    setFilters,
  } = useSalesReport({ hasPermission: true });

  useEffect(() => {
    if (customerId) {
      setFilters((prev) => ({ ...prev, customer_id: customerId }));
    }
  }, [customerId, setFilters]);

  const totals = reportData?.totals ?? {
    total_sub_total: 0,
    total_grand_total: 0,
    total_due_amount: 0,
    total_discount: 0,
    total_vat: 0,
    total_paid_amount: 0,
    total_pending_order: 0,
    total_completed_order: 0,
    total_refund_order: 0,
  };

  const orders = reportData?.orders ?? [];
  const totalOrders =
    totals.total_completed_order +
    totals.total_pending_order +
    totals.total_refund_order;

  // Chart Data Preparation (Kept as is)
  const salesSummaryData = useMemo(
    () => [
      { label: "Grand Total", value: Number(totals.total_grand_total) },
      { label: "Sub Total", value: Number(totals.total_sub_total) },
      { label: "Paid", value: Number(totals.total_paid_amount) },
      { label: "Discount", value: Number(totals.total_discount) },
      { label: "VAT", value: Number(totals.total_vat) },
      { label: "Due", value: Number(totals.total_due_amount) },
    ],
    [totals]
  );

  const statusData: StatusData[] = useMemo(
    () => [
      {
        name: "Completed",
        value: totals.total_completed_order,
        color: "#ea580c",
      },
      { name: "Pending", value: totals.total_pending_order, color: "#fb923c" },
      { name: "Returned", value: totals.total_refund_order, color: "#fed7aa" },
    ],
    [totals]
  );

  const revenueTrend: DailySalesData[] = useMemo(() => {
    const map: Record<string, DailySalesData> = {};
    orders.forEach((o) => {
      const date = o.created_at.split("T")[0];
      if (!map[date]) map[date] = { date, sales: 0, paid: 0, orders: 0 };
      map[date].sales += Number(o.grand_total);
      map[date].paid += Number(o.paid_amount);
      map[date].orders += 1;
    });
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
  }, [orders]);

  // ----------------------------------------
  // Statement Logic (Modified)
  // ----------------------------------------
  const { start_date, end_date } = getMonthDateRange(selectedMonth);

  // Destructure page and setPage from the hook
  const {
    data: statementData,
    loading: statementLoading,
    page,
    setPage,
  } = useCustomerStatement({
    start_date,
    end_date,
    customer_id: customerId!,
  });

  const statement = statementData?.statement;
  const fullTransactions = statementData?.full ?? []; // Used for Print
  const paginatedTransactions = statementData?.paginated?.data ?? []; // Used for Table
  const paginationMeta = statementData?.paginated?.meta; // Used for Controls

  const [openPrintPreview, setOpenPrintPreview] = useState(false);

  // ----------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2
            className="animate-spin text-orange-500 mx-auto mb-4"
            size={48}
          />
          <p className="text-gray-600">Loading sales report...</p>
        </div>
      </div>
    );
  }

  const index = Number(selectedMonth.split("-")[1]);
  const month = MONTHS[index - 1];

  return (
    <div className="min-h-screen">
      <div className="">
        {/* Header & Filter */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">{title}</h1>
            <p className="text-gray-600">
              Comprehensive overview of your sales performance
            </p>
          </div>
          <div className="flex justify-end mb-5">
            <div className="flex flex-col gap-3">
              <Button onClick={() => setOpenMonth(true)} variant={"primary"}>
                {selectedMonth ? month.name + " Selected" : "Select Month"}
              </Button>
              {openMonth && (
                <MonthSelectModal
                  open={openMonth}
                  onOpenChange={setOpenMonth}
                  selectedMonth={selectedMonth}
                  setSelectedMonth={setSelectedMonth}
                />
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={DollarSign}
            title="Total Revenue"
            value={`৳${totals.total_grand_total}`}
            subtitle={`Subtotal: ৳${totals.total_sub_total.toLocaleString()}`}
          />
          <StatCard
            icon={ShoppingCart}
            title="Total Orders"
            value={totalOrders}
            subtitle={`Paid: ৳${totals.total_paid_amount.toLocaleString()}`}
          />
          <StatCard
            icon={CheckCircle}
            title="Completed Orders"
            value={totals.total_completed_order}
            subtitle={`Discount: ৳${totals.total_discount.toLocaleString()}`}
          />
          <StatCard
            icon={Clock}
            title="Pending Orders"
            value={totals.total_pending_order}
            subtitle={`VAT: ৳${totals.total_vat.toLocaleString()}`}
          />
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg border-2 border-orange-100 mb-6">
          <div className="border-b-2 border-orange-100">
            <div className="flex gap-2 p-2">
              {(
                ["overview", "trends", "products", "statement"] as TabType[]
              ).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${activeTab === tab
                    ? "bg-orange-500 text-white"
                    : "text-gray-600 hover:bg-orange-50"
                    }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {/* ... Other Tabs (Overview, Trends, Products) kept the same ... */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2 bg-white rounded-lg p-4 border-2 border-orange-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Sales Summary
                    </h3>
                    <div style={{ width: "100%", height: 260 }}>
                      <ResponsiveContainer>
                        <BarChart
                          data={salesSummaryData}
                          margin={{ top: 10, right: 20, left: -12, bottom: 20 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#fde6d6"
                          />
                          <XAxis dataKey="label" stroke="#9a3412" />
                          <YAxis stroke="#9a3412" />
                          <Tooltip content={<ChartTooltip />} />
                          <Bar
                            dataKey="value"
                            fill="#f97316"
                            radius={[8, 8, 8, 8]}
                            barSize={28}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border-2 border-orange-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Order Status
                    </h3>
                    <div style={{ width: "100%", height: 260 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={statusData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            innerRadius={40}
                            paddingAngle={4}
                            cornerRadius={8}
                            label={({ name, percent }: any) =>
                              `${name}: ${(percent * 100).toFixed(0)}%`
                            }
                          >
                            {statusData.map((entry, idx) => (
                              <Cell key={`cell-${idx}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip content={<ChartTooltip />} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border-2 border-orange-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Revenue Trend
                  </h3>
                  <div style={{ width: "100%", height: 320 }}>
                    <ResponsiveContainer>
                      <LineChart
                        data={revenueTrend}
                        margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#fde6d6" />
                        <XAxis dataKey="date" stroke="#9a3412" />
                        <YAxis stroke="#9a3412" />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="sales"
                          stroke="#ea580c"
                          strokeWidth={3}
                        />
                        <Line
                          type="monotone"
                          dataKey="paid"
                          stroke="#fb923c"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "trends" && <DailyTrends orders={orders} />}
            {activeTab === "products" && <TopProducts orders={orders} />}

            {activeTab === "statement" && (
              <div>
                <div className="flex justify-end mb-4">
                  <Button
                    variant="primary"
                    onClick={() => setOpenPrintPreview(true)}
                    disabled={statementLoading || fullTransactions.length === 0}
                  >
                    Print Statement
                  </Button>
                </div>

                {statementLoading ? (
                  <div className="py-10 text-center">
                    <Loader2 className="animate-spin text-orange-500 mx-auto mb-3" />
                    <p className="text-gray-600">Loading statement...</p>
                  </div>
                ) : (
                  <>
                    {/* Customer Info & Summary */}
                    <div className="bg-white border-2 border-orange-100 rounded-lg p-4 mb-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-3">
                        Customer Statement
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-orange-600 mb-2">
                            Customer
                          </h4>
                          <div className="text-gray-800">
                            <p>
                              <strong>Name:</strong> {statement?.customer?.name}
                            </p>
                            <p>
                              <strong>Email:</strong>{" "}
                              {statement?.customer?.email}
                            </p>
                            <p>
                              <strong>Phone:</strong>{" "}
                              {statement?.customer?.phone}
                            </p>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-orange-600 mb-2">
                            Summary
                          </h4>
                          <div className="text-gray-800">
                            <p>
                              <strong>Opening Outstanding:</strong> ৳
                              {statement?.opening_outstanding}
                            </p>
                            <p>
                              <strong>Total CR:</strong> ৳{statement?.total_cr}
                            </p>
                            <p>
                              <strong>Total DR:</strong> ৳{statement?.total_dr}
                            </p>
                            <p className="text-lg font-bold mt-1">
                              Final Outstanding:{" "}
                              <span className="text-orange-600">
                                ৳{statement?.final_outstanding}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Transactions Table (Displaying PAGINATED data) */}
                    <div className="bg-white border-2 border-orange-100 rounded-lg p-4">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">
                        Transactions
                      </h3>

                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr className="bg-orange-50 text-left text-gray-700">
                              <th className="p-3 border-b">Date</th>
                              <th className="p-3 border-b">Txn ID</th>
                              <th className="p-3 border-b">Order</th>
                              <th className="p-3 border-b">Credit</th>
                              <th className="p-3 border-b">Debit</th>
                              <th className="p-3 border-b">Outstanding</th>
                            </tr>
                          </thead>

                          <tbody>
                            {paginatedTransactions.map((t) => (
                              <tr
                                key={t.id}
                                className="hover:bg-orange-50 transition border-b"
                              >
                                <td className="p-3 text-gray-700">
                                  {t.created_at}
                                </td>
                                <td className="p-3 text-gray-700">
                                  {t.transactionId}
                                </td>
                                <td className="p-3 text-gray-700">
                                  {t.order?.order_number}
                                </td>
                                <td className="p-3 text-green-600 font-medium">
                                  {t.cr > 0 ? `৳${t.cr}` : "-"}
                                </td>
                                <td className="p-3 text-red-600 font-medium">
                                  {t.dr > 0 ? `৳${t.dr}` : "-"}
                                </td>
                                <td className="p-3 font-semibold text-gray-900">
                                  ৳{t.outstanding}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        {paginatedTransactions.length === 0 && (
                          <p className="text-center text-gray-600 py-5">
                            No transactions found for this month.
                          </p>
                        )}
                      </div>

                      {/* Pagination Controls */}
                      {paginationMeta && paginationMeta.last_page > 1 && (
                        <div className="flex items-center justify-between mt-4 border-t border-gray-100 pt-4">
                          <div className="text-sm text-gray-500">
                            Showing {paginationMeta.current_page} of{" "}
                            {paginationMeta.last_page} pages
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={paginationMeta.current_page === 1}
                              onClick={() =>
                                setPage((prev) => Math.max(prev - 1, 1))
                              }
                            >
                              <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={
                                paginationMeta.current_page ===
                                paginationMeta.last_page
                              }
                              onClick={() => setPage((prev) => prev + 1)}
                            >
                              Next <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* Print Preview Component - Uses FULL Data */}
                <PrintCustomerStatement
                  open={openPrintPreview}
                  onClose={() => setOpenPrintPreview(false)}
                  statement={statement}
                  transactions={fullTransactions}
                  monthLabel={month.name}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
