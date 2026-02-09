"use client";
// src/types/sales.ts
export type FixDayFilter =
  | "today"
  | "yesterday"
  | "current_week"
  | "last_week"
  | "last_month"
  | "last_six_months"
  | "custom";

export type YesNoAll = "yes" | "no" | "all";

export interface SalesFilters {
  customer_id?: number | string;
  status?: string;
  payment_status?: string;
  has_discount?: YesNoAll;
  has_vat?: YesNoAll;
  has_due?: YesNoAll;
  fix_day?: FixDayFilter | string;
  start_date?: string;
  end_date?: string;
}

/* Product inside an order (API shape) */
export interface Product {
  product_id: number;
  product_name: string | null;
  quantity: number;
  price: string;
  grand_total: string;
}

/* Order (API shape) */
export interface Order {
  order_id: number;
  order_number: string;
  customer_id: number;
  sub_total: number;
  grand_total: number;
  paid_amount: number;
  due_amount: number;
  status: string;
  created_at: string;
  products: Product[];
}

/* Totals object */
export interface SalesReportTotals {
  total_sub_total: number;
  total_grand_total: number;
  total_due_amount: number;
  total_discount: number;
  total_vat: number;
  total_paid_amount: number;
  total_pending_order: number;
  total_completed_order: number;
  total_refund_order: number;
}

/* Full response payload data */
export interface SalesReportResponse {
  totals: SalesReportTotals;
  orders: Order[];
}

/* Helper/Chart types */
export interface DailySalesData {
  date: string;
  sales: number;
  paid: number;
  orders: number;
}

export interface StatusData {
  name: string;
  value: number;
  color: string;
}

export interface ProductSales {
  name: string;
  quantity: number;
  revenue: number;
}

import { useDebouncedSearch } from "@/hooks/useDebounceSearch";
import { useMemo, useEffect, useState } from "react";
import { RootState } from "@/redux/rootReducer";
import { useSelector } from "react-redux";
import { SALES_REPORT_API } from "@/api/api";

const formatDate = (d: Date) => d.toISOString().split("T")[0];

const getDateRange = (filter: FixDayFilter) => {
  const today = new Date();
  switch (filter) {
    case "today":
      return { start_date: formatDate(today), end_date: formatDate(today) };
    case "yesterday": {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      return { start_date: formatDate(y), end_date: formatDate(y) };
    }
    case "current_week": {
      const start = new Date(today);
      start.setDate(today.getDate() - today.getDay());
      return { start_date: formatDate(start), end_date: formatDate(today) };
    }
    case "last_week": {
      const end = new Date(today);
      end.setDate(today.getDate() - today.getDay() - 1);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      return { start_date: formatDate(start), end_date: formatDate(end) };
    }
    case "last_month": {
      const start = new Date(today);
      start.setMonth(start.getMonth() - 1);
      return { start_date: formatDate(start), end_date: formatDate(today) };
    }
    case "last_six_months": {
      const start = new Date(today);
      start.setMonth(start.getMonth() - 6);
      return { start_date: formatDate(start), end_date: formatDate(today) };
    }
    default:
      return { start_date: "", end_date: "" };
  }
};

export function useSalesReport({
  hasPermission = true,
}: {
  hasPermission?: boolean;
}) {
  const { filters, setFilters, debouncedFilters } =
    useDebouncedSearch<SalesFilters>({
      customer_id: "",
      status: "all",
      payment_status: "all",
      has_discount: "all",
      has_vat: "all",
      has_due: "all",
      fix_day: "last_month",
      start_date: "",
      end_date: "",
    });

  const [data, setData] = useState<SalesReportResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { token } = useSelector((s: RootState) => s.user);

  const processedFilters = useMemo(() => {
    const p: Record<string, any> = {};

    // if no custom start/end, derive from fix_day
    if (
      (!debouncedFilters.start_date || !debouncedFilters.end_date) &&
      debouncedFilters.fix_day
    ) {
      const { start_date, end_date } = getDateRange(
        debouncedFilters.fix_day as FixDayFilter
      );
      if (start_date) p.start_date = start_date;
      if (end_date) p.end_date = end_date;
    } else {
      if (debouncedFilters.start_date)
        p.start_date = debouncedFilters.start_date;
      if (debouncedFilters.end_date) p.end_date = debouncedFilters.end_date;
    }

    if (
      debouncedFilters.customer_id &&
      String(debouncedFilters.customer_id).trim() !== ""
    ) {
      p.customer_id = debouncedFilters.customer_id;
    }
    if (debouncedFilters.status && debouncedFilters.status !== "all")
      p.status = debouncedFilters.status;
    if (
      debouncedFilters.payment_status &&
      debouncedFilters.payment_status !== "all"
    )
      p.payment_status = debouncedFilters.payment_status;
    if (
      debouncedFilters.has_discount &&
      debouncedFilters.has_discount !== "all"
    )
      p.has_discount = debouncedFilters.has_discount === "yes" ? 1 : 0;
    if (debouncedFilters.has_vat && debouncedFilters.has_vat !== "all")
      p.has_vat = debouncedFilters.has_vat === "yes" ? 1 : 0;
    if (debouncedFilters.has_due && debouncedFilters.has_due !== "all")
      p.has_due = debouncedFilters.has_due === "yes" ? 1 : 0;

    return p;
  }, [debouncedFilters]);

  const fetchReport = async (signal?: AbortSignal) => {
    if (
      filters.fix_day === "custom" &&
      (!filters.start_date || !filters.end_date)
    ) {
      return;
    }
    if (!hasPermission) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      Object.entries(processedFilters).forEach(([k, v]) =>
        params.append(k, String(v))
      );
      const url = `${SALES_REPORT_API}?${params.toString()}`;
      const res = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        signal,
      });
      const json = await res.json();
      if (json.success) {
        console.log({ json });
        setData(json.data as SalesReportResponse);
      } else {
        setData(null);
        setError(json.message ?? "Failed to fetch report");
      }
    } catch (err: any) {
      if (err?.name === "AbortError") return;
      console.error("useSalesReport fetch error:", err);
      setError(err?.message ?? "Unknown error");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchReport(controller.signal);
    return () => controller.abort();
    // note: processedFilters is an object - stringify for stable dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(processedFilters), token, hasPermission]);

  return {
    data,
    loading,
    error,
    filters,
    setFilters,
    refetch: () => fetchReport(),
  };
}
