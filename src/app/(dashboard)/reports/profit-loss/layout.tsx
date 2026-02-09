'use client'
import React from "react";
import ProfitLossTab from "./_components/ProfitLossTab";
import { usePathname } from "next/navigation";

const ProfitLossLayout = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname()
    console.log(pathname)
    const getPageMetadata = (path: string) => {
        switch (path) {
            case '/reports/profit-loss/monthly':
                return {
                    title: 'Monthly P&L Report',
                    description: 'Detailed monthly profit and loss statement.'
                };
            case '/reports/profit-loss/customer':
                return {
                    title: 'Customer Profit & Loss',
                    description: 'Select a customer to analyze detailed profitability.'
                };
            case '/reports/profit-loss/sales-person':
                return {
                    title: 'Sales Person Profit & Loss',
                    description: 'Select a sales person to analyze detailed profitability.'
                };
            case '/reports/profit-loss/products':
                return {
                    title: 'Products Profit & Loss',
                    description: 'Select a product to analyze detailed profitability.'
                };
            default:
                return {
                    title: 'Profit & Loss Reports',
                    description: 'View various profit and loss reports for your business.'
                };
        }
    };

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
            <ProfitLossTab />
            {children}
        </div>
    );
};

export default ProfitLossLayout;