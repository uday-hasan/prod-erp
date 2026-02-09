"use client";

import React from "react";
import { usePathname } from "next/navigation";

import SalesReportTab from "./_components/SalesReportTab";

const getPageMetadata = (path: string) => {
    switch (path) {
        case "/reports/sales/customer":
            return {
                title: "Customer Sales Report",
                description: "Filter sales performance by specific customers.",
            };
        case "/reports/sales/sales-person":
            return {
                title: "Sales Person Report",
                description: "Track the performance of each sales person.",
            };
        case "/reports/sales/products":
            return {
                title: "Product Sales Report",
                description: "Analyze top performing products and revenue.",
            };
        default:
            return {
                title: "Sales Reports",
                description: "Monitor revenue, orders, and performance across the team.",
            };
    }
};

const SalesReportsLayout = ({ children }: { children: React.ReactNode }) => {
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
            <SalesReportTab />
            {children}
        </div>
    );
};

export default SalesReportsLayout;

