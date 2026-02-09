// src/components/report/DailyTrends.tsx
"use client";

import { DailySalesData, Order } from "@/hooks/reports/useSalesReport";
import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

// build daily data
const buildDailyData = (orders: Order[]): DailySalesData[] => {
  const map: Record<string, DailySalesData> = {};
  orders.forEach((o) => {
    const date = o.created_at.split("T")[0];
    if (!map[date]) map[date] = { date, sales: 0, paid: 0, orders: 0 };
    map[date].sales += Number(o.grand_total);
    map[date].paid += Number(o.paid_amount);
    map[date].orders += 1;
  });
  return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
};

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
            {p.payload[p.dataKey].toLocaleString
              ? p.payload[p.dataKey].toLocaleString()
              : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function DailyTrends({ orders }: { orders: Order[] }) {
  const data = useMemo(() => buildDailyData(orders), [orders]);
  console.log(orders);
  if (!data.length) {
    return (
      <div className="text-center py-12 text-gray-500">
        No sales data available
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Daily Sales Trend
      </h3>
      <div style={{ width: "100%", height: 380 }}>
        <ResponsiveContainer>
          <LineChart data={data}>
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
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name="Sales ($)"
            />
            <Line
              type="monotone"
              dataKey="orders"
              stroke="#fb923c"
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Orders"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
