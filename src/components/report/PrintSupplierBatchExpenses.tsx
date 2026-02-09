"use client";

import React, { useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";

import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { MaterialStockExpenseItem, ProductStockExpenseItem } from "@/hooks/reports/useGetSupplierProductExpense";

type SubjectField = {
    label: string;
    value?: string | number | null;
};

type PrintSupplierBatchExpensesProps = {
    open: boolean;
    onClose: () => void;
    materialExpenses: MaterialStockExpenseItem[];
    productExpenses: ProductStockExpenseItem[];
    dateRange: string;
    reportTitle?: string;
    subjectDetails?: {
        title: string;
        fields: SubjectField[];
    };
    firstPageQuantity?: number;
    otherPageQuantity?: number;
    landscape?: boolean;
};

const safeText = (v?: string | number | null) =>
    v === null || v === undefined ? "N/A" : String(v);

const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "N/A";
    try {
        return new Date(dateString).toLocaleDateString();
    } catch {
        return "N/A";
    }
};

const PrintSupplierBatchExpenses = ({
    open,
    onClose,
    materialExpenses,
    productExpenses,
    dateRange,
    reportTitle = "Supplier Batch Expense Report",
    subjectDetails,
    firstPageQuantity,
    otherPageQuantity,
    landscape = true, // Default to landscape for wide tables
}: PrintSupplierBatchExpensesProps) => {
    const printRef = useRef<HTMLDivElement>(null);

    const ITEMS_FIRST_PAGE = firstPageQuantity || 10;
    const ITEMS_OTHER_PAGES = otherPageQuantity || 15;
    const isLandscape = landscape;

    const { checkAccess } = useCheckPermission();
    const listMeta = checkAccess("settings.list");
    const { meta } = useMeta({ hasPermission: listMeta });

    const themeColor =
        meta.find((m) => m.meta_key === "Invoice Base Color")?.meta_value ||
        "#f97316";

    const companyName = meta.find((m) => m.meta_key === "Company Name")?.meta_value;
    const address = meta.find((m) => m.meta_key === "Company Address")?.meta_value;
    const contact = meta.find((m) => m.meta_key === "Contact")?.meta_value;
    const email = meta.find((m) => m.meta_key === "Email")?.meta_value;
    const website = meta.find((m) => m.meta_key === "Website")?.meta_value;
    const logo = meta.find((m) => m.meta_key === "Website Logo")?.meta_value;

    /* ---------------- PRINT ---------------- */
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `${reportTitle.replace(/\s+/g, "_")}_${dateRange}`,
    });

    if (!open || (materialExpenses.length === 0 && productExpenses.length === 0))
        return null;

    /* ---------------- TOTALS ---------------- */
    const materialTotal = materialExpenses.reduce((sum, item) => sum + item.total_price, 0);
    const productTotal = productExpenses.reduce((sum, item) => sum + item.total_price, 0);
    const grandTotal = materialTotal + productTotal;

    /* ---------------- PAGINATION ---------------- */
    // Combine both material and product expenses into sections
    const sections: Array<{
        title: string;
        items: (MaterialStockExpenseItem | ProductStockExpenseItem)[];
        type: "material" | "product";
    }> = [];

    if (materialExpenses.length > 0) {
        sections.push({
            title: "Material Stock Expenses",
            items: materialExpenses,
            type: "material",
        });
    }

    if (productExpenses.length > 0) {
        sections.push({
            title: "Product Stock Expenses",
            items: productExpenses,
            type: "product",
        });
    }

    // For pagination, we'll treat each section separately for simplicity
    const paginatedSections = sections.map((section) => {
        const pages: typeof section.items[] = [];
        const items = section.items;

        if (items.length <= ITEMS_FIRST_PAGE) {
            pages.push(items);
        } else {
            pages.push(items.slice(0, ITEMS_FIRST_PAGE));
            let index = ITEMS_FIRST_PAGE;
            while (index < items.length) {
                pages.push(items.slice(index, index + ITEMS_OTHER_PAGES));
                index += ITEMS_OTHER_PAGES;
            }
        }

        return { ...section, pages };
    });

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-white w-full max-w-7xl h-[95vh] rounded-lg shadow-lg flex flex-col">
                {/* ACTION BAR */}
                <div className="flex justify-between items-center px-6 py-4 bg-gray-100 border-b">
                    <h2 className="font-bold text-lg">{reportTitle}</h2>
                    <div className="flex gap-3">
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            <Printer size={18} /> Print
                        </button>
                        <button
                            onClick={onClose}
                            className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                        >
                            <X size={18} /> Close
                        </button>
                    </div>
                </div>

                {/* PREVIEW */}
                <div className="flex-1 overflow-auto bg-gray-200 p-8">
                    <div
                        className={`mx-auto bg-white shadow-lg ${isLandscape ? "max-w-[1123px]" : "max-w-[794px]"
                            }`}
                    >
                        <div ref={printRef}>
                            <style>{`
                @media print {
    @page {
      size: A4 ${isLandscape ? "landscape" : "portrait"};
      margin: 15mm;
    }
    
    .page {
      position: relative;
      padding: 40px;
      padding-bottom: 120px;
      min-height: ${isLandscape ? "794px" : "1100px"};
    }
    
    .page:last-child {
      break-after: auto;
      page-break-after: auto;
    }
    
    footer {
      position: absolute;
      bottom: 20px;
      left: 40px;
      right: 40px;
      padding-top: 12px;
      border-top: 2px solid ${themeColor};
      display: flex;
      justify-content: space-between;
      font-size: 10px;
    }
  }

  * { box-sizing: border-box; }
  body { font-family: Arial, sans-serif; }

  .page {
    padding: 40px;
    display: flex;
    flex-direction: column;
    min-height: ${isLandscape ? "790px" : "1100px"};
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 3px solid ${themeColor};
    padding-bottom: 16px;
    margin-bottom: 24px;
  }

  .brand img { width: 120px; margin-bottom: 6px; }
  .brand span {
    color: ${themeColor};
    font-weight: 700;
    text-transform: uppercase;
    font-size: 14px;
  }

  .subject-section {
    border: 2px solid ${themeColor};
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 20px;
    background: #fff5e8;
  }

  .subject-section h3 {
    color: ${themeColor};
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    margin-bottom: 12px;
    letter-spacing: 0.05em;
  }

  .subject-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px;
    font-size: 11px;
  }

  .subject-field .label {
    display: block;
    color: #666;
    font-size: 10px;
    text-transform: uppercase;
    margin-bottom: 2px;
  }

  .subject-field .value {
    font-weight: 600;
    color: #333;
  }

  .section-title {
    color: ${themeColor};
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    margin: 16px 0 8px 0;
    letter-spacing: 0.05em;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 10px;
    margin-bottom: 16px;
  }

  th, td {
    border: 1.4px solid ${themeColor};
    padding: 5px;
  }

  th {
    background: #fff5e8;
    color: ${themeColor};
    text-transform: uppercase;
  }

  td.number, th.number { text-align: right; }

  tfoot td {
    font-weight: 700;
    background: #fff9f2;
  }

  footer {
    margin-top: auto;
    padding-top: 12px;
    border-top: 2px solid ${themeColor};
    display: flex;
    justify-content: space-between;
    font-size: 11px;
  }

  footer strong { color: ${themeColor}; display: block; }
              `}</style>

                            {paginatedSections.map((section, sectionIdx) =>
                                section.pages.map((pageItems, pageIndex) => {
                                    const isFirstPage = sectionIdx === 0 && pageIndex === 0;
                                    const isLastSection = sectionIdx === paginatedSections.length - 1;
                                    const isLastPageOfSection = pageIndex === section.pages.length - 1;
                                    const isLastPage = isLastSection && isLastPageOfSection;

                                    return (
                                        <div className="page" key={`${sectionIdx}-${pageIndex}`}>
                                            {isFirstPage && (
                                                <header>
                                                    <div className="brand">
                                                        {logo && <img src={logo} alt="Logo" />}
                                                        <span>{reportTitle}</span>
                                                    </div>
                                                    <div>
                                                        <strong>{dateRange}</strong>
                                                        <div>{materialExpenses.length + productExpenses.length} records</div>
                                                    </div>
                                                </header>
                                            )}

                                            {isFirstPage && subjectDetails && (
                                                <div className="subject-section">
                                                    <h3>{subjectDetails.title}</h3>
                                                    <div className="subject-grid">
                                                        {subjectDetails.fields.map((f, i) => (
                                                            <div key={i} className="subject-field">
                                                                <span className="label">{f.label}</span>
                                                                <span className="value">{safeText(f.value)}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {pageIndex === 0 && (
                                                <h3 className="section-title">{section.title}</h3>
                                            )}

                                            <table>
                                                <thead>
                                                    <tr>
                                                        <th>Batch No</th>
                                                        <th>Invoice No</th>
                                                        <th>Imported Date</th>
                                                        <th className="number">Quantity</th>
                                                        <th>Unit</th>
                                                        <th className="number">Unit Price</th>
                                                        {section.type === "material" && <th className="number">Due Amount</th>}
                                                        <th className="number">Total Price</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {pageItems.map((item, i) => {
                                                        const materialItem = item as MaterialStockExpenseItem;
                                                        return (
                                                            <tr key={i}>
                                                                <td>{safeText(item.batch_no)}</td>
                                                                <td>{safeText(item.invoice_no)}</td>
                                                                <td>{formatDate(item.imported_date)}</td>
                                                                <td className="number">{item.imported_quantity}</td>
                                                                <td>{safeText(item.measurement_unit?.name)}</td>
                                                                <td className="number">{formatCurrency(item.unit_price)}</td>
                                                                {section.type === "material" && (
                                                                    <td className="number">{formatCurrency(materialItem.due_amount)}</td>
                                                                )}
                                                                <td className="number">{formatCurrency(item.total_price)}</td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>

                                                {isLastPageOfSection && (
                                                    <tfoot>
                                                        <tr>
                                                            <td colSpan={section.type === "material" ? 7 : 6} style={{ textAlign: "right" }}>
                                                                {section.title} Total
                                                            </td>
                                                            <td className="number">
                                                                {formatCurrency(
                                                                    section.type === "material" ? materialTotal : productTotal
                                                                )}
                                                            </td>
                                                        </tr>
                                                    </tfoot>
                                                )}
                                            </table>

                                            {isLastPage && (
                                                <footer>
                                                    <div>
                                                        <strong>Address</strong>
                                                        {address || "N/A"}
                                                    </div>
                                                    <div>
                                                        <strong>Contact</strong>
                                                        {contact || "N/A"}
                                                    </div>
                                                    <div>
                                                        <strong>Email</strong>
                                                        {email || "N/A"}
                                                    </div>
                                                    <div>
                                                        <strong>Website</strong>
                                                        {website || "N/A"}
                                                    </div>
                                                </footer>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrintSupplierBatchExpenses;
