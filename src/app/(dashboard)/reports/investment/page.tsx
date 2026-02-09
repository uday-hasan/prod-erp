"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle, DollarSign, Loader2, Wallet } from "lucide-react";

import DateFilter from "@/components/shared/custom/DateFilter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PrintSupplierBatchExpenses from "@/components/report/PrintSupplierBatchExpenses";
import { SupplierInfo } from "@/hooks/inventory/useSuppliers";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useGetSupplierProductExpense } from "@/hooks/reports/useGetSupplierProductExpense";
import { formatCurrency } from "@/lib/fotmatCurrency";

import SupplierSidebar from "./_components/SupplierSidebar";
import SupplierStatementView from "./_components/SupplierStatementView";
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

const InvestmentReportPage = () => {
    const { checkAccess } = useCheckPermission();
    const hasPermission = checkAccess("report_sale.view") || checkAccess("report_profit_loss.view");

    const [filters, setFilters] = useState(getCurrentMonthDates());
    const [selectedSupplier, setSelectedSupplier] = useState<SupplierInfo | null>(null);
    const [openPrint, setOpenPrint] = useState(false);
    const [activeTab, setActiveTab] = useState("supplier");
    const [reportTypeTab, setReportTypeTab] = useState("batchwise"); // New state for BatchWise/Statement tabs

    const { data, loading, error } = useGetSupplierProductExpense(
        hasPermission && Boolean(selectedSupplier) && activeTab === "supplier",
        filters.start_date,
        filters.end_date,
        selectedSupplier?.id,
        filters.all,
        filters.order_by as "asc" | "desc"
    );

    const report = data?.data;
    const materialExpenses = report?.material_stock_expense_list ?? [];
    const productExpenses = report?.ready_stock_expense_list ?? [];
    const isInitialLoading = loading && Boolean(selectedSupplier) && !report && activeTab === "supplier";

    // Debug: Log data structure
    if (report && activeTab === "supplier") {
        console.log("Report data:", report);
        console.log("Material expenses:", materialExpenses);
        console.log("Product expenses:", productExpenses);
    }
    const dateRangeLabel = `${filters.start_date} to ${filters.end_date}`;

    const summaryCards = useMemo(() => {
        if (!report) return [];
        return [
            {
                key: "material_product_expense",
                label: "Material Stock Expense",
                value: report.material_product_expense,
                icon: DollarSign,
            },
            {
                key: "total_product_expense",
                label: "Finished Product Expense",
                value: report.total_product_expense,
                icon: CheckCircle,
            },
            {
                key: "total_product_expense",
                label: "Total Expense",
                value: report.total_product_expense,
                icon: Wallet,
            },
        ];
    }, [report]);

    if (!hasPermission) {
        return (
            <div className="min-h-screen bg-orange-50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 text-orange-500" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
                    <p className="text-gray-600">You do not have permission to view reports.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen ">
            <div className=" mx-auto space-y-6">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
                    {/* <TabsList className="bg-orange-50 border border-orange-200 rounded-full flex-wrap gap-2 p-1">
                        <TabsTrigger
                            value="supplier"
                            className="text-orange-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-gradient-to-r hover:from-orange-500 hover:to-orange-600 hover:text-white hover:shadow-md px-4 py-2 transition-colors"
                        >
                            Supplier
                        </TabsTrigger>
                    </TabsList> */}

                    <TabsContent value="investment" className="mt-6">
                        <div className="bg-white border border-dashed border-orange-200 rounded-lg p-20 text-center">
                            <h2 className="text-2xl font-semibold text-gray-700 mb-2">Coming Soon</h2>
                            <p className="text-gray-500">Investment reports will be available here soon.</p>
                        </div>
                    </TabsContent>

                    <TabsContent value="supplier" className=" space-y-6 ">
                        <div className="flex justify-end">
                            <div className="flex flex-col md:flex-row items-end gap-3 w-full lg:w-auto">
                                <div className="flex-1">
                                    <DateFilter filters={filters} setFilters={setFilters} mode="from-to" showAll={true} />
                                </div>
                                <SupplierSidebar
                                    hasPermission={hasPermission}
                                    selectedSupplier={selectedSupplier}
                                    onSelect={setSelectedSupplier}
                                />
                            </div>
                        </div>

                        {!selectedSupplier ? (
                            <div className="bg-white border border-dashed border-orange-200 rounded-lg p-10 text-center text-gray-600">
                                <p className="text-lg font-medium">Select a supplier to view expense details.</p>
                                <p className="text-sm mt-2">Use the selector to choose a supplier and set the date range.</p>
                            </div>
                        ) : isInitialLoading ? (
                            <div className="bg-white border border-orange-100 rounded-lg p-10 text-center text-gray-600">
                                <Loader2 className="mx-auto mb-4 animate-spin text-orange-500" size={42} />
                                <p>Fetching expense data for {selectedSupplier.name}...</p>
                            </div>
                        ) : error ? (
                            <div className="bg-white border border-red-100 rounded-lg p-6 text-center">
                                <AlertCircle className="mx-auto mb-2 text-red-500" size={32} />
                                <p className="text-red-600 font-medium">{error}</p>
                            </div>
                        ) : !report ? (
                            <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                                No expense data available for this selection.
                            </div>
                        ) : (
                            <>
                                {/* Nested Tabs for BatchWise and Statement */}
                                <Tabs value={reportTypeTab} onValueChange={setReportTypeTab} className="w-full space-y-4">
                                    <TabsList className="bg-orange-50 border border-orange-200 rounded-full flex-wrap gap-2 p-1">
                                        <TabsTrigger
                                            value="batchwise"
                                            className="text-orange-700 rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-gradient-to-r hover:from-orange-500 hover:to-orange-600 hover:text-white hover:shadow-md px-4 py-2 transition-colors"
                                        >
                                            BatchWise
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="statement"
                                            className="text-orange-700 rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-gradient-to-r hover:from-orange-500 hover:to-orange-600 hover:text-white hover:shadow-md px-4 py-2 transition-colors"
                                        >
                                            Statement
                                        </TabsTrigger>
                                    </TabsList>

                                    {/* BatchWise Tab Content */}
                                    <TabsContent value="batchwise" className="space-y-6">
                                        {(materialExpenses.length > 0 || productExpenses.length > 0) && (
                                            <>
                                                {materialExpenses.length > 0 && (
                                                    <div className="bg-white border border-orange-100 rounded-lg p-6">
                                                        <div className="flex items-center justify-between gap-3">
                                                            <div className="mb-4">
                                                                <h2 className="text-xl font-semibold text-gray-900">Material Stock</h2>
                                                                <p className="text-sm text-gray-500">
                                                                    Material stock for {report?.supplier?.name || selectedSupplier?.name}.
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
                                                                    disabled={materialExpenses.length === 0 && productExpenses.length === 0}
                                                                >
                                                                    Print Preview
                                                                </Button>
                                                            </div>
                                                        </div>
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full border-collapse text-sm">
                                                                <thead>
                                                                    <tr className="bg-orange-50 text-gray-700">
                                                                        <th className="p-3 border-b text-left">Batch No</th>
                                                                        <th className="p-3 border-b text-left">Invoice No</th>
                                                                        <th className="p-3 border-b text-left">Imported Date</th>
                                                                        <th className="p-3 border-b text-right">Quantity</th>
                                                                        <th className="p-3 border-b text-left">Unit</th>
                                                                        <th className="p-3 border-b text-right">Unit Price</th>
                                                                        <th className="p-3 border-b text-right">Due Amount</th>
                                                                        <th className="p-3 border-b text-right">Total Price</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {materialExpenses.map((item) => (
                                                                        <tr key={item.id} className="border-b hover:bg-orange-50/60 transition">
                                                                            <td className="p-3 text-gray-900 underline">
                                                                                <Link href={`/make-product/stock/${item.id}`}>
                                                                                    {item.batch_no || "N/A"}
                                                                                </Link>
                                                                            </td>
                                                                            <td className="p-3 text-gray-700">
                                                                                {item.invoice_no || "N/A"}
                                                                            </td>
                                                                            <td className="p-3 text-gray-700">
                                                                                {item.imported_date ? new Date(item.imported_date).toLocaleDateString() : "N/A"}
                                                                            </td>
                                                                            <td className="p-3 text-right text-gray-900">
                                                                                {item.imported_quantity}
                                                                            </td>
                                                                            <td className="p-3 text-gray-700">
                                                                                {item.measurement_unit?.name || "N/A"}
                                                                            </td>
                                                                            <td className="p-3 text-right text-gray-900">
                                                                                {formatCurrency(item.unit_price)}
                                                                            </td>
                                                                            <td className="p-3 text-right text-gray-900">
                                                                                {formatCurrency(item.due_amount)}
                                                                            </td>
                                                                            <td className="p-3 text-right text-gray-900 font-semibold">
                                                                                {formatCurrency(item.total_price)}
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                )}

                                                {productExpenses.length > 0 && (
                                                    <div className="bg-white border border-orange-100 rounded-lg p-6">
                                                        <div className="mb-4">
                                                            <h2 className="text-xl font-semibold text-gray-900">Product Stock</h2>
                                                            <p className="text-sm text-gray-500">
                                                                Product stock for {report?.supplier?.name || selectedSupplier?.name}.
                                                            </p>
                                                        </div>
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full border-collapse text-sm">
                                                                <thead>
                                                                    <tr className="bg-orange-50 text-gray-700">
                                                                        <th className="p-3 border-b text-left">Batch No</th>
                                                                        <th className="p-3 border-b text-left">Invoice No</th>
                                                                        <th className="p-3 border-b text-left">Imported Date</th>
                                                                        <th className="p-3 border-b text-right">Quantity</th>
                                                                        <th className="p-3 border-b text-left">Unit</th>
                                                                        <th className="p-3 border-b text-right">Unit Price</th>
                                                                        <th className="p-3 border-b text-right">Total Price</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {productExpenses.map((item) => (
                                                                        <tr key={item.id} className="border-b hover:bg-orange-50/60 transition">
                                                                            <td className="p-3 text-gray-900 underline">
                                                                                <Link href={`/inventory/stock/${item.id}`}>
                                                                                    {item.batch_no || "N/A"}
                                                                                </Link>
                                                                            </td>
                                                                            <td className="p-3 text-gray-700">
                                                                                {item.invoice_no || "N/A"}
                                                                            </td>
                                                                            <td className="p-3 text-gray-700">
                                                                                {item.imported_date ? new Date(item.imported_date).toLocaleDateString() : "N/A"}
                                                                            </td>
                                                                            <td className="p-3 text-right text-gray-900">
                                                                                {item.imported_quantity}
                                                                            </td>
                                                                            <td className="p-3 text-gray-700">
                                                                                {item.measurement_unit?.name || "N/A"}
                                                                            </td>
                                                                            <td className="p-3 text-right text-gray-900">
                                                                                {formatCurrency(item.unit_price)}
                                                                            </td>
                                                                            <td className="p-3 text-right text-gray-900 font-semibold">
                                                                                {formatCurrency(item.total_price)}
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {materialExpenses.length === 0 && productExpenses.length === 0 && report && (
                                            <div className="bg-white border border-orange-100 rounded-lg p-6 text-center text-gray-600">
                                                No expense records found for this supplier in the selected date range.
                                            </div>
                                        )}
                                    </TabsContent>

                                    {/* Statement Tab Content */}
                                    <TabsContent value="statement" className="space-y-6">
                                        <SupplierStatementView
                                            supplierId={selectedSupplier.id}
                                            supplierName={selectedSupplier.name}
                                            startDate={filters.start_date}
                                            endDate={filters.end_date}
                                            showAll={filters.all}
                                            orderBy={filters.order_by as "asc" | "desc"}
                                            onChange={setFilters}
                                        />
                                    </TabsContent>
                                </Tabs>
                            </>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
            <PrintSupplierBatchExpenses
                open={openPrint}
                onClose={() => setOpenPrint(false)}
                materialExpenses={materialExpenses}
                productExpenses={productExpenses}
                dateRange={dateRangeLabel}
                reportTitle="Supplier Batch Expense Report"
                landscape={true}
                subjectDetails={
                    report?.supplier || selectedSupplier
                        ? {
                            title: "Supplier Details",
                            fields: [
                                { label: "Name", value: report?.supplier?.name || selectedSupplier?.name },
                                { label: "Email", value: report?.supplier?.email || selectedSupplier?.email },
                                { label: "Phone", value: report?.supplier?.phone || selectedSupplier?.phone },
                                { label: "Company", value: report?.supplier?.company_name || selectedSupplier?.company_name },
                                { label: "Address", value: report?.supplier?.address || selectedSupplier?.address },
                            ],
                        }
                        : undefined
                }
            />
        </div >
    );
};

export default InvestmentReportPage;
