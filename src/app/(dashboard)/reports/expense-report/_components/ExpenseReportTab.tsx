"use client";

import React, { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ExpenseReportTab = () => {
    const router = useRouter();
    const pathname = usePathname();

    const tabs = useMemo(
        () => [
            {
                value: "overview",
                label: "Overview",
                href: "/reports/expense-report",
            },
            {
                value: "employee",
                label: "Employee",
                href: "/reports/expense-report/employee",
            },
            {
                value: "product",
                label: "Product",
                href: "/reports/expense-report/product",
            },
        ],
        []
    );

    const activeTab = tabs.find((tab) => tab.href === pathname)?.value ?? "overview";

    const handleChange = (value: string) => {
        const tab = tabs.find((item) => item.value === value);
        if (tab) {
            router.push(tab.href);
        }
    };

    return (
        <Tabs value={activeTab} onValueChange={handleChange} className="w-full space-y-4">
            <TabsList className="bg-orange-50 border border-orange-200 rounded-full flex-wrap gap-2 p-1">
                {tabs.map((tab) => (
                    <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="text-orange-700 rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md px-4 py-2 transition-colors"
                    >
                        {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
};

export default ExpenseReportTab;


