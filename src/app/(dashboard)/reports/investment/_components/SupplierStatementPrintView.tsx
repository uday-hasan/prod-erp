"use client";

import React, { useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { SupplierStatementResponse, SupplierStatementTransaction } from "@/types/supplierStatement";

interface SupplierStatementPrintViewProps {
    open: boolean;
    onClose: () => void;
    statementData: SupplierStatementResponse;
    supplierName: string;
}

const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

const SupplierStatementPrintView: React.FC<SupplierStatementPrintViewProps> = ({
    open,
    onClose,
    statementData,
    supplierName
}) => {
    const printRef = useRef<HTMLDivElement>(null);

    const { checkAccess } = useCheckPermission();
    const listMeta = checkAccess("settings.list");
    const { meta } = useMeta({ hasPermission: listMeta || true });

    const themeColor =
        meta.find((m) => m.meta_key === "Invoice Base Color")?.meta_value ||
        "#f97316";

    const companyName = meta.find((m) => m.meta_key === "Company Name")?.meta_value;
    const address = meta.find((m) => m.meta_key === "Company Address")?.meta_value;
    const contact = meta.find((m) => m.meta_key === "Contact")?.meta_value;
    const email = meta.find((m) => m.meta_key === "Email")?.meta_value;
    const website = meta.find((m) => m.meta_key === "Website")?.meta_value;
    const logo = meta.find((m) => m.meta_key === "Website Logo")?.meta_value;

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Supplier_Statement_${supplierName.replace(/\s+/g, "_")}`,
    });

    if (!open || !statementData) return null;

    const { statement, full } = statementData;
    const transactions = full; // Use full array for printing, not paginated

    // Pagination logic
    const ITEMS_FIRST_PAGE = 18;
    const ITEMS_OTHER_PAGES = 30;
    const data = transactions;
    // const data = Array.from({ length: 25 }).flatMap(() => transactions);

    const pages: SupplierStatementTransaction[][] = [];

    if (data.length <= ITEMS_FIRST_PAGE) {
        pages.push(data);
    } else {
        pages.push(data.slice(0, ITEMS_FIRST_PAGE));
        let index = ITEMS_FIRST_PAGE;
        while (index < data.length) {
            pages.push(data.slice(index, index + ITEMS_OTHER_PAGES));
            index += ITEMS_OTHER_PAGES;
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-white w-full max-w-7xl h-[95vh] rounded-lg shadow-lg flex flex-col">
                {/* ACTION BAR */}
                <div className="flex justify-between items-center px-6 py-4 bg-gray-100 border-b">
                    <h2 className="font-bold text-lg">Supplier Statement - {supplierName}</h2>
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
                    <div className="mx-auto bg-white shadow-lg max-w-[794px]">
                        <div ref={printRef}>
                            <style>{`
                @media print {
                  @page {
                    size: A4 portrait;
                    margin: 15mm;
                  }
                  
                  .page {
                    min-height: auto !important;
                    height: auto !important;
                    break-after: page;
                    page-break-after: always;
                  }
                  
                  .page:last-child {
                    break-after: auto;
                    page-break-after: auto;
                  }
                }

                * { box-sizing: border-box; }
                body { font-family: Arial, sans-serif; }

                .page {
                  padding: 40px;
                  display: flex;
                  flex-direction: column;
                  min-height: 1100px;
                }

                header {
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-end;
                  border-bottom: 3px solid ${themeColor};
                  padding-bottom: 16px;
                  margin-bottom: 20px;
                }

                .brand img { width: 120px; margin-bottom: 6px; }
                .brand span {
                  color: ${themeColor};
                  font-weight: 700;
                  text-transform: uppercase;
                  font-size: 14px;
                }

                .summary-section {
                  background: #fff5e8;
                  border: 2px solid ${themeColor};
                  border-radius: 8px;
                  padding: 16px;
                  margin-bottom: 20px;
                  display: grid;
                  grid-template-columns: repeat(4, 1fr);
                  gap: 16px;
                }

                .summary-item {
                  text-align: center;
                }

                .summary-label {
                  font-size: 10px;
                  color: #666;
                  text-transform: uppercase;
                  margin-bottom: 4px;
                  font-weight: 600;
                }

                .summary-value {
                  font-size: 14px;
                  font-weight: 700;
                }

                .supplier-info {
                  background: #f9f9f9;
                  border: 1px solid #ddd;
                  border-radius: 6px;
                  padding: 12px;
                  margin-bottom: 20px;
                  font-size: 11px;
                }

                .supplier-info strong {
                  color: ${themeColor};
                }

                table {
                  width: 100%;
                  border-collapse: collapse;
                  font-size: 10px;
                }

                th, td {
                  border: 1.4px solid ${themeColor};
                  padding: 6px;
                }

                th {
                  background: #fff5e8;
                  color: ${themeColor};
                  text-transform: uppercase;
                  font-weight: 700;
                }

                td.number, th.number { text-align: right; }
                td.center, th.center { text-align: center; }

                .text-red { color: #dc2626; }
                .text-green { color: #16a34a; }
                .text-orange { color: #ea580c; }

                footer {
                  margin-top: auto;
                  padding-top: 12px;
                  border-top: 2px solid ${themeColor};
                  display: flex;
                  justify-content: space-between;
                  font-size: 10px;
                }

                footer strong { color: ${themeColor}; display: block; margin-bottom: 4px; }
              `}</style>

                            {pages.map((pageTransactions, pageIndex) => {
                                const isFirst = pageIndex === 0;
                                const isLast = pageIndex === pages.length - 1;

                                return (
                                    <div className="page" key={pageIndex}>
                                        {isFirst && (
                                            <>
                                                <header>
                                                    <div className="brand">
                                                        {logo && <img src={logo} alt="Logo" />}
                                                        <span>Supplier Statement</span>
                                                    </div>
                                                    <div>
                                                        <strong style={{ fontSize: "16px", color: themeColor }}>
                                                            {statement.supplier.name}
                                                        </strong>
                                                        <div style={{ fontSize: "11px" }}>Generated: {new Date().toLocaleDateString()}</div>
                                                    </div>
                                                </header>

                                                {/* Supplier Info */}
                                                <div className="supplier-info">
                                                    <div style={{ marginBottom: "6px" }}>
                                                        <strong>Company:</strong> {statement.supplier.company_name || "N/A"}
                                                    </div>
                                                    <div style={{ marginBottom: "6px" }}>
                                                        <strong>Phone:</strong> {statement.supplier.phone || "N/A"}
                                                    </div>
                                                    <div style={{ marginBottom: "6px" }}>
                                                        <strong>Email:</strong> {statement.supplier.email || "N/A"}
                                                    </div>
                                                    <div>
                                                        <strong>Address:</strong> {statement.supplier.address || "N/A"}
                                                    </div>
                                                </div>

                                                {/* Summary */}
                                                <div className="summary-section">
                                                    {/* <div className="summary-item">
                                                        <div className="summary-label">Opening Outstanding</div>
                                                        <div className="summary-value">{formatCurrency(statement.opening_outstanding)}</div>
                                                    </div> */}
                                                    <div className="summary-item">
                                                        <div className="summary-label">Total Credit</div>
                                                        <div className="summary-value text-green">{formatCurrency(statement.total_cr)}</div>
                                                    </div>
                                                    <div className="summary-item">
                                                        <div className="summary-label">Total Debit</div>
                                                        <div className="summary-value text-red">{formatCurrency(statement.total_dr)}</div>
                                                    </div>
                                                    <div className="summary-item">
                                                        <div className="summary-label">Final Outstanding</div>
                                                        <div className="summary-value text-orange">{formatCurrency(statement.final_outstanding)}</div>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        {/* Table */}
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th style={{ width: "12%" }}>Date</th>
                                                    <th style={{ width: "28%" }}>Remarks</th>
                                                    <th className="center" style={{ width: "8%" }}>Qty</th>
                                                    <th className="number" style={{ width: "13%" }}>Debit</th>
                                                    <th className="number" style={{ width: "13%" }}>Credit</th>
                                                    <th className="number" style={{ width: "13%" }}>Outstanding</th>
                                                    {/* <th style={{ width: "13%" }}>Action By</th> */}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {pageTransactions.map((transaction, idx) => (
                                                    <tr key={idx}>
                                                        <td>{formatDate(transaction.date)}</td>
                                                        <td style={{ fontSize: "9px" }}>{transaction.remarks}</td>
                                                        <td className="center" style={{ fontWeight: "bold" }}>
                                                            {transaction.stock.imported_quantity}
                                                        </td>
                                                        <td className="number">
                                                            {transaction.dr > 0 ? (
                                                                <span className="text-red" style={{ fontWeight: "bold" }}>
                                                                    {formatCurrency(transaction.dr)}
                                                                </span>
                                                            ) : (
                                                                <span style={{ color: "#999" }}>-</span>
                                                            )}
                                                        </td>
                                                        <td className="number">
                                                            {transaction.cr > 0 ? (
                                                                <span className="text-green" style={{ fontWeight: "bold" }}>
                                                                    {formatCurrency(transaction.cr)}
                                                                </span>
                                                            ) : (
                                                                <span style={{ color: "#999" }}>-</span>
                                                            )}
                                                        </td>
                                                        <td className="number">
                                                            <span className="text-orange" style={{ fontWeight: "bold" }}>
                                                                {formatCurrency(transaction.outstanding)}
                                                            </span>
                                                        </td>
                                                        {/* <td style={{ fontSize: "9px" }}>{transaction.action_by.name}</td> */}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>

                                        {/* Footer - only on last page */}
                                        {isLast && (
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
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupplierStatementPrintView;
