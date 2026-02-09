"use client";

import React, { useMemo, useState } from "react";
import {
    AlertCircle,
    Award,
    BarChart3,
    Layers,
    ListChecks,
    Loader2,
    Package,
} from "lucide-react";

import DateFilter from "@/components/shared/custom/DateFilter";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { getCurrentMonthDates, parseNumber } from "../_components/utils";
import {
    useGetProductExpense,
    MaterialExpenseItem,
    ProductStockExpenseItem,
} from "@/hooks/reports/useGetProductExpense";
import { Button } from "@/components/ui/button";
import { PrintMaterialExpenses } from "@/components/report/PrintMaterialExpenses";
import { PrintProductStockExpenses } from "@/components/report/PrintProductStockExpenses";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

const ProductExpensePage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState({ ...getCurrentMonthDates(), order_by: "asc" });
    const [openMaterialPrint, setOpenMaterialPrint] = useState(false);
    const [openProductPrint, setOpenProductPrint] = useState(false);
    const [activeTab, setActiveTab] = useState<"material" | "product">("material");
    const { data, loading, error } = useGetProductExpense({
        hasPermission,
        start_date: filters.start_date,
        end_date: filters.end_date,
        all: filters.all,
        order_by: filters.order_by as "asc" | "desc",
    });

    const report = data?.data;
    const materialExpenses: MaterialExpenseItem[] = report?.material_stock_expense_list ?? [];
    const productExpenses: ProductStockExpenseItem[] = report?.ready_stock_expense_list ?? [];
    const totalMaterialExpense = parseNumber(report?.material_product_expense ?? 0);
    const totalProductStockExpense = parseNumber(report?.total_product_expense ?? 0);
    const combinedTotal = parseNumber(report?.total_product_expense ?? 0);

    const stats = useMemo(() => {
        if (!productExpenses.length) {
            return {
                totalExpense: combinedTotal,
                material: totalMaterialExpense,
                ready: totalProductStockExpense,
                uniqueProducts: 0,
                totalQuantity: 0,
                averageUnitCost: 0,
                topProduct: null as null | {
                    label: string;
                    total: number;
                    quantity: number;
                },
            };
        }

        const uniqueSet = new Set<number>();
        let computedExpense = 0;
        let totalQuantity = 0;

        const productTotals = new Map<number, { label: string; total: number; quantity: number }>();

        productExpenses.forEach((item) => {
            uniqueSet.add(item.product_id);
            const totalValue = parseNumber(item.total_price);
            const quantity = item.imported_quantity;
            computedExpense += totalValue;
            totalQuantity += quantity;

            const existing = productTotals.get(item.product_id) ?? {
                label: item.product_name || item.invoice_no || item.batch_no || `Product #${item.product_id}`,
                total: 0,
                quantity: 0,
            };

            existing.total += totalValue;
            existing.quantity += quantity;
            productTotals.set(item.product_id, existing);
        });

        const topProduct = Array.from(productTotals.values()).sort((a, b) => b.total - a.total)[0] ?? null;
        const expenseValue = combinedTotal || computedExpense;
        const averageUnitCost = totalQuantity ? expenseValue / totalQuantity : 0;

        return {
            totalExpense: expenseValue,
            uniqueProducts: uniqueSet.size,
            totalQuantity,
            averageUnitCost,
            topProduct,
        };
    }, [productExpenses, combinedTotal]);

    if (!hasPermission) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600">You do not have permission to view expense reports.</p>
                </div>
            </div>
        );
    }

    if (loading && !report) {
        return (
            <div className="min-h-screen p-6 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="animate-spin text-orange-500 mx-auto mb-4" size={48} />
                    <p className="text-gray-600">Loading product expenses...</p>
                </div>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
                    <p className="text-gray-600">{error || "Failed to load product expenses"}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 -mt-20">
            <div className="flex justify-end">
                <div className="flex justify-end">
                    <DateFilter filters={filters} setFilters={setFilters} mode="from-to" showAll />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3">
                {[
                    {
                        key: "total_combined",
                        label: "Total Product Expense",
                        value: stats.totalExpense,
                        icon: Package,
                        color: "text-orange-600",
                        isCurrency: true,
                    },
                    {
                        key: "material_total",
                        label: "Material Stock",
                        value: totalMaterialExpense,
                        icon: Package,
                        color: "text-amber-600",
                        isCurrency: true,
                    },
                    {
                        key: "product_stock_total",
                        label: "Product Stock",
                        value: totalProductStockExpense,
                        icon: Layers,
                        color: "text-indigo-600",
                        isCurrency: true,
                    },
                    // {
                    //     key: "unique_products",
                    //     label: "Unique Products",
                    //     value: stats.uniqueProducts,
                    //     icon: Layers,
                    //     color: "text-blue-600",
                    // },
                    // {
                    //     key: "total_quantity",
                    //     label: "Total Quantity",
                    //     value: stats.totalQuantity,
                    //     icon: ListChecks,
                    //     color: "text-green-600",
                    // },
                    // {
                    //     key: "avg_unit_cost",
                    //     label: "Avg Unit Cost",
                    //     value: stats.averageUnitCost,
                    //     icon: BarChart3,
                    //     color: "text-purple-600",
                    //     isCurrency: true,
                    // },
                ].map((card) => {
                    const Icon = card.icon;
                    const displayValue =
                        typeof card.value === "number"
                            ? card.isCurrency
                                ? formatCurrency(card.value)
                                : card.value.toLocaleString()
                            : card.value;

                    return (
                        <div
                            key={card.key}
                            className="bg-white rounded-lg p-4 border border-orange-100 hover:border-orange-300 transition"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                        {card.label}
                                    </p>
                                    <p className="text-xl font-semibold text-gray-900">{displayValue}</p>
                                </div>
                                <div className="p-2 rounded-full bg-orange-50">
                                    <Icon className={card.color} size={20} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <Tabs
                className="space-y-6"
                value={activeTab}
                onValueChange={(value) => setActiveTab(value as "material" | "product")}
            >
                <TabsList className="bg-orange-50/70 border border-orange-200 rounded-full p-1 flex-wrap gap-2">
                    <TabsTrigger className="rounded-full" value="material">Material Stock</TabsTrigger>
                    <TabsTrigger className="rounded-full" value="product">Product Stock</TabsTrigger>
                </TabsList>

                <TabsContent value="material" className="mt-0">
                    <div className="bg-white rounded-lg border-2 border-orange-100 p-6 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Material Stock Expenses</h2>
                                <p className="text-sm text-gray-500">
                                    Total: {formatCurrency(stats.material?.toString() || "0")} {filters.all === 1 ? "All" : `Between ${filters.start_date} and ${filters.end_date}`}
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
                                <Button
                                    variant="primary"
                                    disabled={materialExpenses.length === 0}
                                    onClick={() => setOpenMaterialPrint(true)}
                                >
                                    Print Material
                                </Button>
                            </div>
                        </div>

                        {materialExpenses.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-orange-50 text-gray-700">
                                            <th className="p-3 border-b text-left">Imported Date</th>
                                            <th className="p-3 border-b text-left">Batch / Invoice</th>
                                            <th className="p-3 border-b text-right">Quantity</th>
                                            <th className="p-3 border-b text-right">Unit Price</th>
                                            <th className="p-3 border-b text-right">Total Price</th>
                                            <th className="p-3 border-b text-left">Supplier</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {materialExpenses.map((item) => (
                                            <tr key={item.id} className="border-b hover:bg-orange-50/70 transition">
                                                <td className="p-3 text-gray-700">
                                                    {new Date(item.imported_date!).toLocaleDateString()}
                                                </td>
                                                <td className="p-3 text-gray-700">
                                                    {item.batch_no || "-"} / {item.invoice_no || "-"}
                                                </td>
                                                <td className="p-3 text-right text-gray-700">
                                                    {item.imported_quantity.toLocaleString()} {item.measurement_unit?.name || ""}
                                                </td>
                                                <td className="p-3 text-right text-gray-700">
                                                    {formatCurrency(parseNumber(item.unit_price))}
                                                </td>
                                                <td className="p-3 text-right text-gray-900 font-semibold">
                                                    {formatCurrency(parseNumber(item.total_price))}
                                                </td>
                                                <td className="p-3 text-gray-700">{item.supplier?.name || "-"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No material stock expense data for this period.</p>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="product" className="mt-0">
                    <div className="bg-white rounded-lg border-2 border-orange-100 p-6 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Product Stock Expenses</h2>
                                <p className="text-sm text-gray-500">
                                    Total: {formatCurrency(totalProductStockExpense)} between {filters.start_date} and {filters.end_date}.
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
                                <Button
                                    variant="primary"
                                    disabled={productExpenses.length === 0}
                                    onClick={() => setOpenProductPrint(true)}
                                >
                                    Print Product
                                </Button>
                            </div>
                        </div>

                        {productExpenses.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-orange-50 text-gray-700">
                                            <th className="p-3 border-b text-left">Product ID</th>
                                            <th className="p-3 border-b text-left">Batch / Invoice</th>
                                            <th className="p-3 border-b text-right">Quantity</th>
                                            <th className="p-3 border-b text-right">Unit Price</th>
                                            <th className="p-3 border-b text-right">Total Price</th>
                                            <th className="p-3 border-b text-left">Supplier</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {productExpenses.map((item) => (
                                            <tr key={item.id} className="border-b hover:bg-orange-50/70 transition">
                                                <td className="p-3 text-gray-700">#{item.product_id}</td>
                                                <td className="p-3 text-gray-700">
                                                    {item.batch_no || "-"} / {item.invoice_no || "-"}
                                                </td>
                                                <td className="p-3 text-right text-gray-700">
                                                    {item.imported_quantity.toLocaleString()}
                                                </td>
                                                <td className="p-3 text-right text-gray-700">
                                                    {formatCurrency(parseNumber(item.unit_price))}
                                                </td>
                                                <td className="p-3 text-right text-gray-900 font-semibold">
                                                    {formatCurrency(parseNumber(item.total_price))}
                                                </td>
                                                <td className="p-3 text-gray-700">{item.supplier?.name || "-"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">No product expense data for this period.</p>
                        )}
                    </div>
                </TabsContent>
            </Tabs>

            <PrintMaterialExpenses
                open={openMaterialPrint}
                onClose={() => setOpenMaterialPrint(false)}
                expenses={materialExpenses}
                dateRange={`${filters.all != 1 ? filters.start_date + " to " + filters.end_date : "All"}`}
            />
            <PrintProductStockExpenses
                open={openProductPrint}
                onClose={() => setOpenProductPrint(false)}
                expenses={productExpenses}
                dateRange={`${filters.start_date} to ${filters.end_date}`}
            />
        </div>
    );
};

export default ProductExpensePage;


