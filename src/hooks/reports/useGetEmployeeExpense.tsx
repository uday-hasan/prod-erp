"use client";

import { useCallback, useEffect, useState } from "react";
import { EMPLOYEE_EXPENSE_REPORT_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
export type EmployeeInfo = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
};

export type EmployeeExpenseType = {
    id: number;
    name: string;
    slug: string;
};

export type EmployeeExpenseItem = {
    id: number;
    employee_id: number;
    employee: EmployeeInfo;
    amount: number;
    expense_date: string;
    description: string | null;
    status: string;
    expense_type: EmployeeExpenseType | null;
};

export type EmployeeExpenseReportData = {
    total_employee_expense: number;
    employee_expense_list: EmployeeExpenseItem[];
};

export type EmployeeExpenseResponse = {
    success: boolean;
    message: string;
    data: EmployeeExpenseReportData;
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

export const useGetEmployeeExpense = (
    hasPermission?: boolean,
    employeeId?: number,
    start_date?: string,
    end_date?: string,
    resourcePath?: string,
    all?: number,
    order_by?: "asc" | "desc"
) => {
    const [data, setData] = useState<EmployeeExpenseResponse | undefined>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const token = useSelector((state: RootState) => state.user.token);

    const fetchData = useCallback(async () => {
        if (!hasPermission || !employeeId) {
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
            const endpoint = normalizedPath ? `${EMPLOYEE_EXPENSE_REPORT_API}${normalizedPath}` : EMPLOYEE_EXPENSE_REPORT_API;
            const separator = endpoint.includes("?") ? "&" : "?";
            let url;
            if (all && all === 1) {
                url = `${endpoint}${separator}all=${all}&employee_id=${employeeId}&order_by=${order_by || "asc"}`;
            } else {
                url = `${endpoint}${separator}start_date=${startDate}&end_date=${endDate}&employee_id=${employeeId}&order_by=${order_by || "asc"}`;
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
            console.error("Error fetching employee expense report", err);
            setError("Failed to fetch employee expense report");
            setData(undefined);
        } finally {
            setLoading(false);
        }
    }, [token, start_date, end_date, employeeId, hasPermission, resourcePath, order_by]);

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


