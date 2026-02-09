"use client";

import React from "react";
import { usePathname } from "next/navigation";

import ExpenseReportTab from "./_components/ExpenseReportTab";

const getPageMetadata = (path: string) => {
    switch (path) {
        case "/reports/expense-report/employee":
            return {
                title: "Employee Expense Report",
                description: "Track how much each employee or expense owner spends.",
            };
        case "/reports/expense-report/product":
            return {
                title: "Product Expense Report",
                description: "Review manufacturing and procurement related costs.",
            };
        default:
            return {
                title: "Expense Reports",
                description: "Monitor operational expenses, payables, and product costs.",
            };
    }
};

const ExpenseReportLayout = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname();
    const { title, description } = getPageMetadata(pathname);

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div>
                <div className="flex items-center gap-3 flex-wrap">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-1">{title}</h1>
                        <p className="text-gray-600">{description}</p>
                    </div>
                </div>
            </div>
            <ExpenseReportTab />
            {children}
        </div>
    );
};

export default ExpenseReportLayout;


