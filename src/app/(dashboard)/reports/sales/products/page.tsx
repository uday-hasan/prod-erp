"use client";

import { useMemo, useState } from "react";
import { AlertCircle, BadgePercent, CheckCircle, DollarSign, Loader2, Package, Percent } from "lucide-react";

import DateFilter from "@/components/shared/custom/DateFilter";
import { Button } from "@/components/ui/button";
import PrintSalesOrders from "@/components/report/PrintSalesOrders";
import { Product } from "@/hooks/inventory/useProducts";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useGetSalesSummary } from "@/hooks/reports/useGetSalesSummary";
import { formatCurrency } from "@/lib/fotmatCurrency";

import SalesProductSidebar from "../_components/ProductSidebar";
import Link from "next/link";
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

const ProductSalesReportPage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission =
        checkAccess("report_sale.view") || checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState(getCurrentMonthDates());
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [productGrade, setProductGrade] = useState<string>("none");
    const [openPrint, setOpenPrint] = useState(false);

    // Handle product grade change - clear product selection when grade is selected
    const handleGradeChange = (grade: string) => {
        setProductGrade(grade);
        if (grade !== "none") {
            setSelectedProduct(null);
        }
    };

    // Handle product selection - reset grade to none when product is selected
    const handleProductSelect = (product: Product | null) => {
        setSelectedProduct(product);
        if (product) {
            setProductGrade("none");
        }
    };

    // Build filter based on product or grade (mutually exclusive)
    const productFilter = useMemo(() => {
        if (productGrade !== "none") {
            return { product_grade: productGrade };
        } else if (selectedProduct) {
            return { product_id: selectedProduct.id };
        }
        return undefined;
    }, [selectedProduct, productGrade]);

    // Fetch data when either product or grade is selected
    const shouldFetch = hasPermission && (Boolean(selectedProduct) || productGrade !== "none");

    const { data, loading, error } = useGetSalesSummary(
        shouldFetch,
        filters.start_date,
        filters.end_date,
        { ...productFilter, all: filters.all, order_by: filters.order_by as "asc" | "desc" }
    );


    const report = data?.data;
    const orders = report?.order_list ?? [];
    const isInitialLoading = loading && shouldFetch && !report;
    const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;

    // Get display name for selected filter
    const getFilterDisplayName = () => {
        if (selectedProduct) return selectedProduct.name;
        if (productGrade !== "none") return productGrade.charAt(0).toUpperCase() + productGrade.slice(1);
        return null;
    };

    const summaryCards = useMemo(() => {
        if (!report) return [];
        return [
            {
                key: "total_quantity",
                label: "Total Quantity",
                value: report.total_quantity,
                icon: DollarSign,
            },
            {
                key: "total_sales",
                label: "Total Sales",
                value: report.total_sales,
                icon: DollarSign,
            },
            {
                key: "total_sub_total",
                label: "Sub Total",
                value: report.total_sub_total,
                icon: Package,
            },
            {
                key: "total_discount_amount",
                label: "Discount Given",
                value: report.total_discount_amount,
                icon: BadgePercent,
            },
            {
                key: "total_paid_amount",
                label: "Paid Amount",
                value: report.total_paid_amount,
                icon: CheckCircle,
            },
            {
                key: "total_vat",
                label: "VAT",
                value: report.total_vat,
                icon: Percent,
            },
        ];
    }, [report]);

    if (!hasPermission) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600">You do not have permission to view sales reports.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen -mt-20">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex justify-end">
                    <div className="flex flex-col md:flex-row items-end gap-3 w-full lg:w-auto">
                        <div className="flex-1">
                            <DateFilter filters={filters} setFilters={setFilters} mode="from-to" showAll={true} />
                        </div>
                        <div>
                            <CustomBasicSelect
                                label="Product Grade"
                                className="py-5"
                                data={[
                                    { label: "None", value: "none" },
                                    { label: "Monograde", value: "monograde" },
                                    { label: "Multigrade", value: "multigrade" }
                                ]}
                                onChange={handleGradeChange}
                                value={productGrade}
                                placeholder="Select Grade"
                            />
                        </div>
                        <SalesProductSidebar
                            hasPermission={hasPermission}
                            selectedProduct={selectedProduct}
                            onSelect={handleProductSelect}
                        // disabled={productGrade !== "none"}
                        />
                    </div>
                </div>

                {!selectedProduct && productGrade === "none" ? (
                    <div className="bg-white border border-dashed border-orange-200 rounded-lg p-10 text-center text-gray-600">
                        <p className="text-lg font-medium">Select a product or product grade to view detailed sales performance.</p>
                        <p className="text-sm mt-2">Use the filter panel to pick a product grade or specific product and date range.</p>
                    </div>
                ) : isInitialLoading ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-10 text-center text-gray-600">
                        <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                        <p>Fetching sales data for {getFilterDisplayName()}...</p>
                    </div>
                ) : error ? (
                    <div className="bg-white border border-red-100 rounded-lg p-6 text-center">
                        <AlertCircle className="mx-auto mb-2 text-red-500" size={32} />
                        <p className="text-red-600 font-medium">{error}</p>
                    </div>
                ) : !report ? (
                    <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                        No sales data available for this selection.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {summaryCards.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {summaryCards.map((card) => {
                                    const Icon = card.icon;
                                    return (
                                        <div
                                            key={card.key}
                                            className="bg-white border border-orange-100 rounded-lg p-5 flex items-center justify-between"
                                        >
                                            <div>
                                                <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                                                    {card.label}
                                                </p>
                                                <p className="text-2xl font-semibold text-gray-900">
                                                    {card.key === "total_quantity" ? card.value : formatCurrency(card.value)}
                                                </p>
                                            </div>
                                            <Icon className="text-orange-600 h-8 w-8" />
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {orders.length > 0 && productGrade === "none" && (
                            <div className="bg-white border border-orange-100 rounded-lg p-6">
                                <div className="mb-4 flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-900">Orders</h2>
                                        <p className="text-sm text-gray-500">
                                            {selectedProduct
                                                ? `All invoices containing ${selectedProduct.name}.`
                                                : `All invoices for ${getFilterDisplayName()} products.`
                                            }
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
                                            onClick={() => setOpenPrint(true)}
                                            disabled={orders.length === 0}
                                        >
                                            Export Orders
                                        </Button>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse text-sm">
                                        <thead>
                                            <tr className="bg-orange-50 text-gray-700">
                                                <th className="p-3 border-b text-left">Invoice</th>
                                                <th className="p-3 border-b text-left">Date</th>
                                                <th className="p-3 border-b text-left">Quantity</th>
                                                <th className="p-3 border-b text-right">Sub Total</th>
                                                <th className="p-3 border-b text-right">Grand Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map((order) => (
                                                <tr key={order.order_id} className="border-b hover:bg-orange-50/60 transition">
                                                    <td className="font-medium text-gray-900">
                                                        <Link className="p-3 underline" href={`/invoice/list/${order.order_id}?isPrint=true`}>
                                                            {order.invoice_no}
                                                        </Link>
                                                    </td>
                                                    <td className="p-3 text-gray-700">
                                                        {new Date(order.order_date).toLocaleDateString()}
                                                    </td>
                                                    <td className="p-3 text-gray-700">
                                                        {order.total_quantity}
                                                    </td>
                                                    <td className="p-3 text-right text-gray-700">
                                                        {formatCurrency(order.sub_total)}
                                                    </td>
                                                    <td className="p-3 text-right text-gray-900">
                                                        {formatCurrency(order.grand_total)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <PrintSalesOrders
                open={openPrint}
                onClose={() => setOpenPrint(false)}
                orders={orders}
                dateRange={dateRangeLabel}
                reportTitle="Product Sales Orders"
                landscape
                firstPageQuantity={10}
                otherPageQuantity={14}
                subjectDetails={
                    selectedProduct
                        ? {
                            title: "Product Details",
                            fields: [
                                { label: "Name", value: selectedProduct.name },
                                { label: "SKU", value: selectedProduct.sku },
                                { label: "Category", value: selectedProduct.category?.name },
                                { label: "Brand", value: selectedProduct.brand?.name },
                            ],
                        }
                        : productGrade !== "none"
                            ? {
                                title: "Product Grade",
                                fields: [
                                    { label: "Grade Type", value: getFilterDisplayName() || "" },
                                ],
                            }
                            : undefined
                }
            />
        </div>
    );
};

export default ProductSalesReportPage;


