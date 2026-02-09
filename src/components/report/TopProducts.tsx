// src/components/report/TopProducts.tsx
"use client";

import { Order, ProductSales } from "@/hooks/reports/useSalesReport";
import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export default function TopProducts({ orders }: { orders: Order[] }) {
  const topProducts: ProductSales[] = useMemo(() => {
    const map: Record<string, ProductSales> = {};
    orders.forEach((o) => {
      (o.products || []).forEach((p) => {
        const name = p.product_name ?? `Product ${p.product_id}`;
        if (!map[name]) map[name] = { name, quantity: 0, revenue: 0 };
        map[name].quantity += p.quantity;
        map[name].revenue += parseFloat(p.grand_total ?? "0");
      });
    });
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  }, [orders]);

  if (!topProducts.length) {
    return (
      <div className="text-center py-12 text-gray-500">
        No product data available
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Top Products by Revenue
      </h3>
      <div style={{ width: "100%", height: 380 }}>
        <ResponsiveContainer>
          <BarChart
            data={topProducts}
            margin={{ top: 10, right: 20, left: -12, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#fde6d6" />
            <XAxis dataKey="name" stroke="#9a3412" tick={{ fontSize: 12 }} />
            <YAxis stroke="#9a3412" />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "2px solid #fb923c",
              }}
            />
            <Legend />
            <Bar
              dataKey="revenue"
              fill="#ea580c"
              radius={[8, 8, 8, 8]}
              barSize={26}
              name="Revenue ($)"
            />
            <Bar
              dataKey="quantity"
              fill="#fb923c"
              radius={[6, 6, 6, 6]}
              barSize={12}
              name="Quantity"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
