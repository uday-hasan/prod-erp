"use client";

import { useCallback, useEffect, useState } from "react";
import { EXPENSE_REPORT_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { ExpenseItemType } from "./useGetProfitLoss";
export type { ExpenseItemType } from "./useGetProfitLoss";

export type Supplier = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    company_name: string | null;
};

export type MeasurementUnit = {
    id: number;
    name: string;
    full_name: string;
};

export type MaterialStockExpense = {
    id: number;
    batch_no: string | null;
    invoice_no: string | null;
    imported_quantity: number;
    unit_price: string | number;
    total_price: string | number;
    imported_date: string | null;
    expired_date: string | null;
    status: string;
    supplier: Supplier | null;
    measurement_unit: MeasurementUnit | null;
};

export type ProductStockExpense = {
    id: number;
    product_id: number;
    batch_no: string | null;
    invoice_no: string | null;
    imported_quantity: number;
    unit_price: string | number;
    payable_amount: string | number | null;
    total_price: string | number;
    discount: string | number | null;
    imported_date: string | null;
    expired_date: string | null;
    status: string;
    supplier: Supplier | null;
    measurement_unit: MeasurementUnit | null;
};

export type ExpenseReportData = {
    total_company_expense: number;
    total_material_stock_expense: number;
    total_product_stock_expense: number;
    total_expense: number;
    company_expense_list: ExpenseItemType[][];
    material_stock_expense_list: MaterialStockExpense[];
    product_stock_expense_list: ProductStockExpense[];
};

export type ExpenseReportResponse = {
    success: boolean;
    message: string;
    data: ExpenseReportData;
};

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
    };
};

export const useGetExpenseReport = (
    hasPermission?: boolean,
    start_date?: string,
    end_date?: string,
    expense_type_id?: string,
    resourcePath?: string,
    all?: number,
    order_by?: "asc" | "desc",
) => {
    const [data, setData] = useState<ExpenseReportResponse | undefined>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const token = useSelector((state: RootState) => state.user.token);

    const fetchData = useCallback(async () => {
        if (!hasPermission) {
            setLoading(false);
            setData(undefined);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const dates = getCurrentMonthDates();
            const startDate = start_date || dates.start_date;
            const endDate = end_date || dates.end_date;

            const normalizedPath = resourcePath?.replace(/^\//, "");
            const endpoint = normalizedPath ? `${EXPENSE_REPORT_API}${normalizedPath}` : EXPENSE_REPORT_API;
            const separator = endpoint.includes("?") ? "&" : "?";
            let url = `${endpoint}${separator}start_date=${startDate}&end_date=${endDate}`;

            if (expense_type_id) {
                url += `&expense_type_id=${expense_type_id}`;
            }
            if (all && all === 1) {
                url += `&all=${all}`;
            }
            url += `&order_by=${order_by || "asc"}`;

            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Application: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const json = await response.json();
            setData(json);
        } catch (err) {
            console.error("Error fetching expense report", err);
            setError("Failed to fetch expense report");
            setData(undefined);
        } finally {
            setLoading(false);
        }
    }, [token, start_date, end_date, expense_type_id, hasPermission, resourcePath, all, order_by]);

    useEffect(() => {
        if (token) {
            fetchData();
        }
    }, [fetchData, token]);

    const refetch = async () => {
        setLoading(true);
        await new Promise((res) => setTimeout(res, 1000));
        await fetchData();
    };

    return { data, loading, error, refetch };
};


