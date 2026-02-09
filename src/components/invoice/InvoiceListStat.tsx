import { formatCurrency } from '@/lib/fotmatCurrency';
import { Package, TrendingUp, User } from 'lucide-react';
import React from 'react'

const InvoiceListStat = ({ orderList, totals }: {
    orderList: boolean;
    totals: {
        totalOrders: number;
        totalRevenue: number;
        totalDue: number;
        uniqueCustomers: number;
    };
}) => {
    return orderList ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Package className="w-6 h-6 text-orange-600" />
                    </div>
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                    {totals.totalOrders}
                </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-amber-600" />
                    </div>
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Due</p>
                <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totals.totalDue)}
                </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <User className="w-6 h-6 text-blue-600" />
                    </div>
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                    Total Customers
                </p>
                <p className="text-2xl font-bold text-gray-900">
                    {totals.uniqueCustomers}
                </p>
            </div>
        </div>
    ) : null
}

export default InvoiceListStat