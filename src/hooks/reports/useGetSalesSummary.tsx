"use client";

import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";

import { SALES_REPORT_API } from "@/api/api";
import { RootState } from "@/redux/rootReducer";

import { ICustomer } from "../useCustomers";
import { Product } from "../inventory/useProducts";

export type SalesOrderItemType = {
    order_id: number;
    invoice_no: string;
    order_date: string;
    customer_id: number;
    customer?: ICustomer;
    sub_total: number;
    grand_total: number;
    discount_amount: number;
    extra_discount: number;
    vat_amount: number;
    paid_amount: number;
    due_amount: number;
    payment_method: string | null;
    payment_status: string;
    status: string;
    sales_person_id: number | null;
    total_quantity?: number;
    products?: {
        quantity: number;
        product: Product;
        refund_quantity: number | null
    }[];
};

export type SalesSummaryDataType = {
    total_sub_total: number;
    total_quantity: number;
    total_sales: number;
    total_discount_amount: number;
    total_extra_discount: number;
    total_vat: number;
    total_paid_amount: number;
    total_due_amount: number;
    total_pending_order: number;
    total_approved_order: number;
    total_delivered_order: number;
    total_refund_order: number;
    total_canceled_order: number;
    order_list: SalesOrderItemType[];
};

export type SalesSummaryResponseType = {
    success: boolean;
    message: string;
    data: SalesSummaryDataType;
};

export type SalesSummaryFilterParams = {
    customer_id?: number;
    sales_person_id?: number;
    product_id?: number;
    product_grade?: string;
    all?: number;
    order_by?: "asc" | "desc";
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

export const useGetSalesSummary = (
    hasPermission?: boolean,
    start_date?: string,
    end_date?: string,
    extraFilters?: SalesSummaryFilterParams
) => {
    const [data, setData] = useState<SalesSummaryResponseType | undefined>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const token = useSelector((state: RootState) => state.user.token);
    const extraFiltersKey = JSON.stringify(extraFilters ?? {});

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
            // params.append("start_date", startDate);
            // params.append("end_date", endDate);


            const extras: SalesSummaryFilterParams = extraFiltersKey ? JSON.parse(extraFiltersKey) : {};
            params.append("order_by", extras.order_by || "asc");
            if (extras.all !== 1) {
                params.append("start_date", startDate);
                params.append("end_date", endDate);
            }

            if (extras.all === 1) {
                params.append("all", "1");
            }

            if (extras.customer_id) {
                params.append("customer_id", String(extras.customer_id));
            }
            if (extras.sales_person_id) {
                params.append("sales_person_id", String(extras.sales_person_id));
            }
            if (extras.product_id) {
                params.append("product_id", String(extras.product_id));
            }
            if (extras.product_grade) {
                params.append("product_grade", extras.product_grade);
            }
            // if (extras.all && extras.all === 1) {
            //     params.append("all", String(extras.all));
            // }

            const url = `${SALES_REPORT_API}?${params.toString()}`;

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
            console.error("Error fetching sales summary report", err);
            setError("Failed to fetch sales summary report");
            setData(undefined);
        } finally {
            setLoading(false);
        }
    }, [token, start_date, end_date, hasPermission, extraFiltersKey]);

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


