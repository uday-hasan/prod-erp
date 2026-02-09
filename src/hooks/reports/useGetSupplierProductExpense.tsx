"use client";

import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";

import { SUPPLIER_PRODUCT_EXPENSE_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";

export type SupplierInfo = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    company_name: string | null;
    address: string | null;
    type: string;
    image: string | null;
    created_by: number;
    created_at: string;
    updated_at: string;
};

export type MeasurementUnitInfo = {
    id: number;
    name: string;
};

export type MaterialStockExpenseItem = {
    id: number;
    batch_no: string | null;
    invoice_no: string | null;
    imported_quantity: number;
    unit_price: number;
    total_price: number;
    due_amount: number;
    imported_date: string | null;
    expired_date: string | null;
    status: string;
    supplier: {
        id: number;
        name: string;
    };
    measurement_unit: MeasurementUnitInfo | null;
};

export type ProductStockExpenseItem = {
    id: number;
    batch_no: string | null;
    invoice_no: string | null;
    imported_quantity: number;
    unit_price: number;
    total_price: number;
    due_amount: number;
    imported_date: string | null;
    expired_date: string | null;
    status: string;
    supplier: {
        id: number;
        name: string;
    };
    measurement_unit: MeasurementUnitInfo | null;
};

export type SupplierProductExpenseDataType = {
    supplier: SupplierInfo;
    material_product_expense: number;
    due_amount: number;
    total_product_stock_expense: number;
    total_product_expense: number;
    material_stock_expense_list: MaterialStockExpenseItem[];
    ready_stock_expense_list: ProductStockExpenseItem[];
};

export type SupplierProductExpenseResponseType = {
    success: boolean;
    message: string;
    data: SupplierProductExpenseDataType;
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

export const useGetSupplierProductExpense = (
    hasPermission?: boolean,
    start_date?: string,
    end_date?: string,
    supplier_id?: number,
    all?: number,
    order_by?: "asc" | "desc"
) => {
    const [data, setData] = useState<SupplierProductExpenseResponseType | undefined>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const token = useSelector((state: RootState) => state.user.token);

    const fetchData = useCallback(async () => {
        if (!hasPermission) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const dates = getCurrentMonthDates();
            const startDate = start_date || dates.start_date;
            const endDate = end_date || dates.end_date;

            const params = new URLSearchParams();
            if (all && all === 1) {
                params.append("all", all.toString());

            } else {
                params.append("start_date", startDate);
                params.append("end_date", endDate);
            }

            if (supplier_id) {
                params.append("supplier_id", String(supplier_id));
            }

            params.append("order_by", order_by || "asc");


            const url = `${SUPPLIER_PRODUCT_EXPENSE_API}?${params.toString()}`;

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
            console.error("Error fetching supplier product expense report", err);
            setError("Failed to fetch supplier product expense report");
            setData(undefined);
        } finally {
            setLoading(false);
        }
    }, [token, start_date, end_date, hasPermission, supplier_id, all, order_by]);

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

