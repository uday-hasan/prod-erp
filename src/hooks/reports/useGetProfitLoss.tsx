"use client";

import { useCallback, useEffect, useState } from "react";
import { PROFIT_LOSS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";

// Expense Type
export type ExpenseItemType = {
    id: number;
    expense_type_id: number;
    expense_type_name: string;
    expense_type_slug: string;
    amount: string;
    expense_date: string;
    description: string;
    status: string;
};

// Due Item Type
export type DueItemType = {
    order_id: number;
    invoice_no: string;
    order_date: string;
    grand_total: number;
    paid_amount: number;
    due_amount: number;
};

// Order Item Type
export type OrderItemType = {
    order_id: number;
    invoice_no: string;
    order_date: string;
    customer_id: number;
    grand_total: number;
    paid_amount: number;
    due_amount: number;
    vat_amount: number;
    discount_amount: number;
    extra_discount: number;
    payment_method: string | null;
    payment_status: string;
    status: string;
};

// Product Order Item Type (for product-specific profit/loss)
export type ProductOrderItemType = {
    order_id: number;
    invoice_no: string;
    order_date: string;
    products: {
        product_id: number;
        product_name: string;
        stock_id: number;
        batch_no: string;
        quantity: number;
        unit_price: string;
        sub_total: string;
        grand_total: string;
        purchase_price: string;
        purchase_total: number;
        total_discount: string;
        total_vat: string;
    }[];
    total_quantity: number;
    total_sub_total: number;
    total_purchase_amount: number;
    total_grand_total: number;
    total_vat: number;
    total_discount: number;
    profit: number;
    grand_total: number;
    paid_amount: number;
    due_amount: number;
};

// Product Profit Loss Summary
export type ProductProfitLossSummary = {
    total_quantity: number;
    total_purchase_amount: number;
    total_sub_total: number;
    total_grand_total: number;
    total_vat: number;
    total_discount: number;
    profit: number;
};

// Top Profitable Product Type
export type TopProfitableProduct = {
    product_id: number;
    product_name: string;
    sku: string;
    total_quantity: number;
    total_sub_total: number;
    total_purchase_amount: number;
    total_grand_total: number;
    total_vat: number;
    total_discount: number;
    profit: number;
};

// Top Profitable Products Data Type
export type TopProfitableProductsData = {
    date_range: [string, string];
    top_profitable_products: TopProfitableProduct[];
    summary: {
        total_products: number;
        total_profit: number;
    };
};

// Product Expense Type
export type ProductExpenseItemType = {
    order_id: number;
    product_id: number;
    product_name: string;
    batch_no: string | null;
    quantity: number;
    purchase_price: string;
    total: number;
};

// Discount Item Type
export type DiscountItemType = {
    order_id: number;
    invoice_no: string;
    order_date: string;
    grand_total: number;
    discount_amount: number;
    extra_discount: number;
    payable_amount: number;
};

// Main Profit Loss Data Type
export type ProfitLossDataType = {
    total_sales: number;
    total_vat: number;
    total_expenses: string;
    total_product_expense: number;
    total_due_amount: number;
    total_due?: number;
    total_discount_amount: number;
    total_extra_discount: number;
    profit: number;
    net_profit: number;
    company_profit: number;
    company_loss: number;
    expense_list: ExpenseItemType[][];
    due_list: DueItemType[];
    order_list: OrderItemType[] | ProductOrderItemType[];
    product_expense_list: ProductExpenseItemType[];
    discount_list: DiscountItemType[];
    summary?: ProductProfitLossSummary;
    top_profitable_products?: TopProfitableProductsData;
};

// Response Type
export type ProfitLossResponseType = {
    success: boolean;
    message: string;
    data: ProfitLossDataType;
};

// Helper function to get current month's first and last date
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

export const useGetProfitLoss = (
    hasPermission?: boolean,
    start_date?: string,
    end_date?: string,
    resourcePath?: string,
    all?: number,
    order_by?: "asc" | "desc"
) => {
    const [data, setData] = useState<ProfitLossResponseType | undefined>();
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

            // Use provided dates or default to current month
            const dates = getCurrentMonthDates();
            const startDate = start_date || dates.start_date;
            const endDate = end_date || dates.end_date;

            const normalizedPath = resourcePath?.replace(/^\//, "");
            const endpoint = normalizedPath
                ? `${PROFIT_LOSS_API}${normalizedPath}`
                : PROFIT_LOSS_API;
            const separator = endpoint.includes("?") ? "&" : "?";
            let url = "";
            if (all) {
                url += `${endpoint}${separator}all=${all}&order_by=${order_by || "asc"}`;
            } else {

                url = `${endpoint}${separator}start_date=${startDate}&end_date=${endDate}&order_by=${order_by || "asc"}`;
            }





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
            console.error("Error fetching profit & loss report", err);
            setError("Failed to fetch profit & loss report");
            setData(undefined);
        } finally {
            setLoading(false);
        }
    }, [token, start_date, end_date, hasPermission, resourcePath, all, order_by]);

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
