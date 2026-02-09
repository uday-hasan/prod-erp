"use client";

import React, { useState, useMemo } from "react";
import { ICustomer, useCustomers } from "@/hooks/useCustomers";
import {
  DailySalesData,
  StatusData,
  useSalesReport,
} from "@/hooks/reports/useSalesReport";
import DailyTrends from "@/components/report/DailyTrends";
import TopProducts from "@/components/report/TopProducts";
import SalesDetails from "@/components/report/SalesDetails";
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
  Filter,
  Loader2,
} from "lucide-react";

type TabType = "overview" | "trends" | "products" | "statement";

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

// small reusable tooltip for recharts (light theme + orange border)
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

export default function SalesReportPageAll({
  title = "Sales Report",
}: {
  title?: string;
}) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  // const [showFilters, setShowFilters] = useState(false);
  const [useCustomDate, setUseCustomDate] = useState(false);

  const { data: customersData } = useCustomers({ hasPermission: true });
  const customers = customersData ?? [];
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(
    null
  );
  const {
    data: reportData,
    loading,
    filters,
    setFilters,
  } = useSalesReport({ hasPermission: true });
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

  // Overview - sales bar data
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

  // Overview - status pie data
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

  // Overview - revenue trend (per-day)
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

  return (
    <div className="min-h-screen">
      <div className="">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">{title}</h1>
            <p className="text-gray-600">
              Comprehensive overview of your sales performance
            </p>
          </div>
          <div className="flex justify-end mb-5">
            <div className="flex gap-3">
              {/* Conditional rendering based on checkbox */}
              {useCustomDate && (
                <div className="min-w-[400px]">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Custom Date Range
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={filters.start_date ?? ""}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          start_date: e.target.value,
                          fix_day: "custom",
                        })
                      }
                      className="flex-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                    />
                    <input
                      type="date"
                      value={filters.end_date ?? ""}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          end_date: e.target.value,
                          fix_day: "custom",
                        })
                      }
                      className="flex-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              )}
              <div className="min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Period
                </label>
                <select
                  value={(filters.fix_day as string) ?? "last_month"}
                  onChange={(e) => {
                    const val = e.target.value;

                    if (val === "custom") {
                      setUseCustomDate(true);
                      setFilters({
                        ...filters,
                        fix_day: "custom",
                        // keep previous custom dates
                      });
                    } else {
                      // leaving custom mode → clear custom dates
                      setUseCustomDate(false);
                      setFilters({
                        ...filters,
                        fix_day: val,
                        start_date: "",
                        end_date: "",
                      });
                    }
                  }}
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="current_week">Current Week</option>
                  <option value="last_week">Last Week</option>
                  <option value="last_month">Last Month</option>
                  <option value="last_six_months">Last 6 Months</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        {/* Filter */}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={DollarSign}
            title="Total Sales"
            value={`৳${totals.total_grand_total.toFixed(2)}`}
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
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    activeTab === tab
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
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Row: Bar + Pie */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Sales Summary Bar */}
                  <div className="lg:col-span-2 bg-white rounded-lg p-4 border-2 border-orange-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Sales Summary
                    </h3>
                    <div style={{ width: "100%", height: 260 }}>
                      <ResponsiveContainer>
                        <BarChart
                          data={salesSummaryData}
                          margin={{
                            top: 10,
                            right: 0,
                            left: 50,
                            bottom: 20,
                          }}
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
                            name="Amount (৳)"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Order Status Pie */}
                  <div className="bg-white rounded-lg p-4 border-2 border-orange-100">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Order Status Distribution
                    </h3>
                    {totalOrders > 0 ? (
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
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        No orders found
                      </div>
                    )}
                  </div>
                </div>

                {/* Revenue Trend */}
                <div className="bg-white rounded-lg p-4 border-2 border-orange-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Revenue Trend (Daily)
                  </h3>
                  {revenueTrend.length ? (
                    <div style={{ width: "100%", height: 320 }}>
                      <ResponsiveContainer>
                        <LineChart
                          data={revenueTrend}
                          margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#fde6d6"
                          />
                          <XAxis dataKey="date" stroke="#9a3412" />
                          <YAxis stroke="#9a3412" />
                          <Tooltip content={<ChartTooltip />} />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="sales"
                            stroke="#ea580c"
                            strokeWidth={3}
                            dot={{ r: 4 }}
                            activeDot={{ r: 6 }}
                            name="Sales ($)"
                          />
                          <Line
                            type="monotone"
                            dataKey="paid"
                            stroke="#fb923c"
                            strokeWidth={2}
                            dot={{ r: 3 }}
                            name="Paid ($)"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      No sales data available
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "trends" && <DailyTrends orders={orders} />}

            {activeTab === "products" && <TopProducts orders={orders} />}

            {activeTab === "statement" && (
              <SalesDetails orders={orders} customer={selectedCustomer} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

{
  /* FILTER CARD */
}
{
  /* <div className="bg-white rounded-lg border-2 border-orange-100 p-4 mb-6">
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="flex items-center gap-2 text-orange-600 font-medium hover:text-orange-700"
          >
            <Filter size={18} />
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer
                </label>
                <select
                  value={filters.customer_id ?? ""}
                  onChange={(e) => {
                    const customer = customers.find(
                      (c) => Number(c.id) === Number(e.target.value)
                    );
                    setSelectedCustomer(customer ? customer : null);
                    setFilters({ ...filters, customer_id: e.target.value });
                  }}
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="">All Customers</option>
                  {customers.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={filters.status ?? "all"}
                  onChange={(e) =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="all">All</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="returned">Returned</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Status
                </label>
                <select
                  value={filters.payment_status ?? "all"}
                  onChange={(e) =>
                    setFilters({ ...filters, payment_status: e.target.value })
                  }
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="all">All</option>
                  <option value="pending">Pending</option>
                  <option value="partial">Partial</option>
                  <option value="paid">Paid</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Period
                </label>
                <select
                  value={(filters.fix_day as string) ?? "last_month"}
                  onChange={(e) =>
                    setFilters({ ...filters, fix_day: e.target.value })
                  }
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="current_week">Current Week</option>
                  <option value="last_week">Last Week</option>
                  <option value="last_month">Last Month</option>
                  <option value="last_six_months">Last 6 Months</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Has Discount
                </label>
                <select
                  value={(filters.has_discount as string) ?? "all"}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      has_discount: e.target.value as "yes" | "no" | "all",
                    })
                  }
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="all">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Has VAT
                </label>
                <select
                  value={(filters.has_vat as string) ?? "all"}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      has_vat: e.target.value as "yes" | "no" | "all",
                    })
                  }
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="all">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Has Due
                </label>
                <select
                  value={(filters.has_due as string) ?? "all"}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      has_due: e.target.value as "yes" | "no" | "all",
                    })
                  }
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                >
                  <option value="all">All</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

              <div className="md:col-span-2 lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Custom Date Range
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={filters.start_date ?? ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        start_date: e.target.value,
                        fix_day: "",
                      })
                    }
                    className="flex-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                  <input
                    type="date"
                    value={filters.end_date ?? ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        end_date: e.target.value,
                        fix_day: "",
                      })
                    }
                    className="flex-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div> */
}
