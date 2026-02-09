"use client";

import { useMemo } from "react";
import { TADA_API } from "@/api/api";
import { useResource } from "@/hooks/useResource";

export interface TadaEmployee {
    id: number;
    name: string;
    email: string | null;
    phone: string;
    username: string;
    designation: string;
    gender: string;
    status: string;
    user_type: string;
    salary_amount: number;
}

export interface TadaApprover {
    id: number;
    name: string;
    email: string;
    phone: string;
    username: string;
    designation: string;
    gender: string;
    status: string;
    user_type: string;
}

export interface TadaTransaction {
    id: number;
    expense_date: string;
    expense_type: {
        id: number;
        name: string;
        slug: string;
    };
    amount: number;
    invoice_number: string | null;
    description: string;
    status: string;
    salary_id: number | null;
    tada_id: number;
    employee: {
        id: number;
        name: string;
        email: string | null;
    };
    creator: {
        id: number;
        name: string;
        email: string;
    };
    approver: {
        id: number;
        name: string;
        email: string;
    } | null;
    attachment: string | null;
    created_at: string;
    updated_at: string;
}

export interface TadaType {
    id: number;
    employee_id: number;
    sources_of_costing: string;
    amount: string;
    date: string;
    remarks: string | null;
    status: "pending" | "approved" | "rejected";
    approved_by: number | null;
    created_at: string;
    employee: TadaEmployee;
    approved_by_user: TadaApprover | null;
    transaction: TadaTransaction | null;
}

export function useTada({
    hasPermission,
    perPage = 20,
}: {
    hasPermission: boolean;
    perPage?: number;
}) {
    // Use useMemo to create a stable empty filters object
    const filters = useMemo(() => ({}), []);

    const resource = useResource<TadaType>(TADA_API, {
        perPage,
        hasPermission,
        filters,
        deleteConfig: {
            confirmText: "This will delete the TA-DA record permanently!",
            successText: "TA-DA record deleted.",
            errorText: "Failed to delete TA-DA record",
        },
    });

    return {
        ...resource,
    };
}
