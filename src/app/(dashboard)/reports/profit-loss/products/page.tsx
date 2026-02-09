"use client";

import { useMemo, useState } from "react";
import { Loader2, AlertCircle, DollarSign, TrendingDown, Activity, Percent, BadgePercent, Wallet, Package, ShoppingCart, TrendingUp } from "lucide-react";
import DateFilter from "@/components/shared/custom/DateFilter";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useGetProfitLoss, ProductOrderItemType } from "@/hooks/reports/useGetProfitLoss";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { Product } from "@/hooks/inventory/useProducts";
import ProductReportSidebar from "../_components/ProductReportSidebar";
import { Button } from "@/components/ui/button";
import PrintProfitLossOrders from "@/components/report/PrintProfitLossOrders";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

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
        all: 0,
        order_by: "asc"
    };
};

const ProductsProfitLossPage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState(getCurrentMonthDates());
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [openPrint, setOpenPrint] = useState(false);

    const { data, loading, error } = useGetProfitLoss(
        hasPermission && Boolean(selectedProduct),
        filters.start_date,
        filters.end_date,
        selectedProduct ? `product/${selectedProduct.id}` : undefined,
        filters.all,
        filters.order_by as "asc" | "desc"
    );

    const profitLoss = data?.data;
    const isInitialLoading = loading && Boolean(selectedProduct) && !profitLoss;
    const isRefetching = loading && Boolean(profitLoss);
    const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;

    const summaryCards = useMemo(() => {
        if (!profitLoss || !profitLoss.summary) return [];
        const summary = profitLoss.summary;
        const profitPositive = summary.profit >= 0;
        return [
            {
                key: "total_quantity",
                label: "Total Quantity",
                value: summary.total_quantity,
                icon: Package,
                color: "text-purple-600",
                isQuantity: true,
            },
            {
                key: "total_purchase_amount",
                label: "Purchase Amount",
                value: summary.total_purchase_amount,
                icon: ShoppingCart,
                color: "text-indigo-600",
            },
            {
                key: "total_sub_total",
                label: "Sub Total",
                value: summary.total_sub_total,
                icon: DollarSign,
                color: "text-blue-600",
            },
            {
                key: "total_grand_total",
                label: "Grand Total",
                value: summary.total_grand_total,
                icon: Wallet,
                color: "text-orange-600",
            },
            {
                key: "total_vat",
                label: "Total VAT",
                value: summary.total_vat,
                icon: Percent,
                color: "text-teal-600",
            },
            {
                key: "total_discount",
                label: "Total Discount",
                value: summary.total_discount,
                icon: BadgePercent,
                color: "text-pink-600",
            },
            {
                key: "profit",
                label: "Profit/Loss",
                value: summary.profit,
                icon: profitPositive ? TrendingUp : TrendingDown,
                color: profitPositive ? "text-green-600" : "text-red-600",
                valueClass: profitPositive ? "text-green-600" : "text-red-600",
            },
        ];
    }, [profitLoss]);

    const handlePrint = () => {
        setOpenPrint(true);
    };

    const handleClosePrint = () => {
        setOpenPrint(false);
    };

    if (!hasPermission) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center bg-white border border-orange-100 rounded-lg p-10">
                    <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600">You do not have permission to view this report.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen ">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex justify-end">

                    <div className="flex flex-col md:flex-row items-end gap-3 w-full lg:w-auto">
                        <div className="flex-1">
                            <DateFilter filters={filters} setFilters={setFilters} mode="from-to" showAll={true} />
                        </div>
                        <ProductReportSidebar
                            hasPermission={hasPermission}
                            selectedProduct={selectedProduct}
                            onSelect={(product) => setSelectedProduct(product)}
                        />
                    </div>
                </div>

                {!selectedProduct ? (
                    <div className="bg-white border border-dashed border-orange-200 rounded-lg p-10 text-center text-gray-600">
                        <p className="text-lg font-medium">Select a product to view profit &amp; loss data.</p>
                        <p className="text-sm mt-2">Use the filter panel to pick a product and set the date range.</p>
                    </div>
                ) : isInitialLoading ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-10 text-center text-gray-600">
                        <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                        <p>Fetching profit &amp; loss data for {selectedProduct.name}...</p>
                    </div>
                ) : error ? (
                    <div className="bg-white border border-red-100 rounded-lg p-6 text-center">
                        <AlertCircle className="mx-auto mb-2 text-red-500" size={32} />
                        <p className="text-red-600 font-medium">{error}</p>
                    </div>
                ) : !profitLoss ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                        No profit &amp; loss data available for this selection.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {summaryCards.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-4">
                                {summaryCards.map((card) => {
                                    const Icon = card.icon;
                                    return (
                                        <div key={card.key} className="bg-white border border-orange-100 rounded-lg p-5 flex items-center justify-between">
                                            <div>
                                                <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">{card.label}</p>
                                                <p className={`text-2xl font-semibold text-gray-900 ${card.valueClass || ""}`}>
                                                    {(card as any).isQuantity ? card.value : formatCurrency(card.value)}
                                                </p>
                                            </div>
                                            <Icon className={`${card.color} h-8 w-8`} />
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {profitLoss.order_list && profitLoss.order_list.length > 0 && (
                            <div className="bg-white border border-orange-100 rounded-lg p-6">
                                <div className="mb-4 flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-900">Orders</h2>
                                        <p className="text-sm text-gray-500">
                                            Orders that include {selectedProduct?.name}.
                                        </p>
                                    </div>
                                    <div className="flex gap-2">

                                        <div>

                                            <CustomBasicSelect data={[
                                                {
                                                    label: "Oldest first",
                                                    value: "asc"
                                                },
                                                {
                                                    label: "Newest first",
                                                    value: "desc"
                                                },
                                            ]} onChange={(value) => setFilters({ ...filters, order_by: value })} value={filters.order_by} />
                                        </div>
                                        <Button variant="primary" onClick={handlePrint}>
                                            Print Orders
                                        </Button>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse text-sm">
                                        <thead>
                                            <tr className="bg-orange-50 text-gray-700">
                                                <th className="p-3 border-b text-left">Invoice</th>
                                                <th className="p-3 border-b text-left">Date</th>
                                                <th className="p-3 border-b text-center">Quantity</th>
                                                <th className="p-3 border-b text-right">Grand Total</th>
                                                <th className="p-3 border-b text-right">Purchase</th>
                                                <th className="p-3 border-b text-right">Profit/Loss</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {profitLoss.order_list.map((order) => {
                                                const productOrder = order as ProductOrderItemType;
                                                const isProfitable = productOrder.profit >= 0;
                                                return (
                                                    <tr key={order.order_id} className="border-b hover:bg-orange-50/60 transition">
                                                        <td className="p-3 font-medium text-gray-900">{order.invoice_no}</td>
                                                        <td className="p-3 text-gray-700">
                                                            {new Date(order.order_date).toLocaleDateString()}
                                                        </td>
                                                        <td className="p-3 text-center text-gray-900 font-medium">
                                                            {productOrder.total_quantity}
                                                        </td>
                                                        <td className="p-3 text-right text-gray-900">
                                                            {formatCurrency(productOrder.total_grand_total)}
                                                        </td>
                                                        <td className="p-3 text-right text-gray-700">
                                                            {formatCurrency(productOrder.total_purchase_amount)}
                                                        </td>
                                                        <td className={`p-3 text-right font-semibold ${isProfitable ? 'text-green-600' : 'text-red-600'}`}>
                                                            {formatCurrency(productOrder.profit)}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        <PrintProfitLossOrders
                            open={openPrint}
                            onClose={handleClosePrint}
                            orders={profitLoss.order_list || []}
                            dateRange={dateRangeLabel}
                            reportTitle="Product Profit & Loss - Orders"
                            landscape={true}
                            subjectDetails={
                                selectedProduct
                                    ? {
                                        title: "Product Information",
                                        fields: [
                                            { label: "Name", value: selectedProduct.name },
                                            { label: "Brand", value: selectedProduct.brand?.name },
                                            { label: "Type", value: selectedProduct.product_type },
                                        ],
                                    }
                                    : undefined
                            }
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductsProfitLossPage;