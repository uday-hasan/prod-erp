"use client";

import { useCallback, useEffect, useState } from "react";
import { PRODUCT_EXPENSE_REPORT_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";

export type SupplierInfo = {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
    company_name?: string | null;
};

export type MeasurementUnitInfo = {
    id: number;
    name: string;
    full_name?: string | null;
};

export type MaterialExpenseItem = {
    id: number;
    batch_no: string | null;
    invoice_no: string | null;
    imported_quantity: number;
    unit_price: number;
    total_price: number;
    imported_date: string | null;
    expired_date: string | null;
    status: string;
    supplier: SupplierInfo | null;
    measurement_unit: MeasurementUnitInfo | null;
};

export type ProductStockExpenseItem = {
    id: number;
    product_id: number;
    product_name?: string | null;
    batch_no: string | null;
    invoice_no: string | null;
    imported_quantity: number;
    unit_price: number;
    payable_amount: number;
    total_price: number;
    discount: number;
    imported_date: string | null;
    expired_date: string | null;
    status: string;
    supplier: SupplierInfo | null;
    measurement_unit: MeasurementUnitInfo | null;
};

export type ProductExpenseResponse = {
    success: boolean;
    message: string;
    data: {
        total_material_stock_expense: number;
        total_product_stock_expense: number;
        total_product_expense: number;
        material_stock_expense_list: MaterialExpenseItem[];
        ready_stock_expense_list: ProductStockExpenseItem[];
        material_product_expense: number;
        ready_product_expense: number;

    };
};

type UseGetProductExpenseParams = {
    hasPermission?: boolean;
    start_date?: string;
    end_date?: string;
    all?: number;
    order_by?: "asc" | "desc"
};

export const useGetProductExpense = ({
    hasPermission = true,
    start_date,
    end_date,
    all,
    order_by,
}: UseGetProductExpenseParams) => {
    const [data, setData] = useState<ProductExpenseResponse | undefined>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const token = useSelector((state: RootState) => state.user.token);

    const fetchData = useCallback(async () => {
        if (!hasPermission) {
            setData(undefined);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams();
            if (all && all === 1) params.append("all", "1");
            else {
                if (start_date) params.append("start_date", start_date);
                if (end_date) params.append("end_date", end_date);
            }

            params.append("order_by", order_by || "asc");

            const url = `${PRODUCT_EXPENSE_REPORT_API}?${params.toString()}`;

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

            const json: ProductExpenseResponse = await response.json();
            setData(json);
        } catch (err) {
            console.error("Error fetching product expense report", err);
            setError("Failed to fetch product expense report");
            setData(undefined);
        } finally {
            setLoading(false);
        }
    }, [hasPermission, start_date, end_date, order_by, token, all]);

    useEffect(() => {
        if (token) {
            fetchData();
        }
    }, [fetchData, token]);

    const refetch = async () => {
        setLoading(true);
        await fetchData();
    };

    return { data, loading, error, refetch };
};


