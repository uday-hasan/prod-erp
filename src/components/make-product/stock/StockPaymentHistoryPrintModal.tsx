"use client";
import React, { useEffect, useRef, useState } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { MATERIAL_STOCKS_API } from "@/api/api";
import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    stockId: number;
    token: string;
    totalRecords: number;
    themeColor?: string;
    stockInfo: {
        raw_material?: string;
        supplier?: string;
        batch_no?: string;
    };
}

interface PaymentRecord {
    id: number;
    supplier: {
        id: number;
        name: string;
        phone: string;
        company_name: string;
    };
    stock: {
        id: number;
        raw_material: string;
        imported_quantity: number;
    };
    date: string;
    amount: string;
    type: string;
    cr: number;
    dr: number;
    outstanding: number;
    opening_outstanding: number;
    action_by: {
        id: number;
        name: string;
        username: string;
        phone: string;
        email: string;
    };
    remarks: string;
    created_at: string;
}

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });

export const StockPaymentHistoryPrintModal: React.FC<Props> = ({
    isOpen,
    onClose,
    stockId,
    token,
    totalRecords,
    stockInfo,
    themeColor: customThemeColor,
}) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [loading, setLoading] = useState(false);

    // Fetch company metadata
    const { checkAccess } = useCheckPermission();
    const listMeta = checkAccess("settings.list");
    const { meta } = useMeta({ hasPermission: listMeta || true });

    // const themeColor =
    //     customThemeColor ||
    //     meta.find((m) => m.meta_key === "Invoice Base Color")?.meta_value ||
    //     "#f97316";

    const companyName = meta.find((m) => m.meta_key === "Company Name")?.meta_value;
    const address = meta.find((m) => m.meta_key === "Company Address")?.meta_value;
    const contact = meta.find((m) => m.meta_key === "Contact")?.meta_value;
    const email = meta.find((m) => m.meta_key === "Email")?.meta_value;
    const website = meta.find((m) => m.meta_key === "Website")?.meta_value;
    const logo = meta.find((m) => m.meta_key === "Website Logo")?.meta_value;
    const themeColor = meta.find((m) => m.meta_key === "Invoice Base Color")?.meta_value;

    const reactToPrintFn = useReactToPrint({
        contentRef,
        documentTitle: `Payment-History-${stockInfo.raw_material}-${stockId}`,
    });

    /* ================= FETCH PAYMENTS ================= */
    useEffect(() => {
        if (!isOpen) return;

        const fetchPayments = async () => {
            setLoading(true);
            try {
                const res = await fetch(
                    `${MATERIAL_STOCKS_API}/supplier/payments?stock_id=${stockId}&per_page=${totalRecords}&page=1&order_by=asc`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                const result = await res.json();

                if (result.success) {
                    setPayments(result.data || []);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchPayments();
    }, [isOpen, stockId, totalRecords, token]);

    if (!isOpen) return null;

    /* ================= PAGINATION LOGIC ================= */
    const itemsPerFirstPage = 22;
    const itemsPerMiddlePage = 30;

    const pages: PaymentRecord[][] = [];
    const PAYMENTS = payments;
    // const PAYMENTS = Array.from({ length: 25 }).flatMap(() => payments);

    if (PAYMENTS.length <= itemsPerFirstPage) {
        pages.push(PAYMENTS);
    } else {
        pages.push(PAYMENTS.slice(0, itemsPerFirstPage));
        let currentIndex = itemsPerFirstPage;

        while (currentIndex < PAYMENTS.length) {
            const remaining = PAYMENTS.length - currentIndex;
            if (remaining <= itemsPerMiddlePage) {
                pages.push(PAYMENTS.slice(currentIndex));
                break;
            } else {
                pages.push(
                    PAYMENTS.slice(currentIndex, currentIndex + itemsPerMiddlePage)
                );
                currentIndex += itemsPerMiddlePage;
            }
        }
    }

    // Calculate totals
    const totalCr = payments.reduce((sum, p) => sum + p.cr, 0);
    const totalDr = payments.reduce((sum, p) => sum + p.dr, 0);
    const finalOutstanding = payments.length > 0 ? payments[payments.length - 1].outstanding : 0;

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
            <div className="bg-white w-full max-w-7xl h-[95vh] rounded-lg shadow-lg flex flex-col">
                {/* Modal Header */}
                <div className="flex justify-between items-center px-6 py-4 bg-gray-100 border-b">
                    <h2 className="text-xl font-bold text-gray-900">
                        Payment History - {stockInfo.raw_material}
                    </h2>
                    <div className="flex gap-3">
                        <button
                            onClick={() => reactToPrintFn()}
                            disabled={loading}
                            className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 flex items-center gap-2 disabled:opacity-50"
                        >
                            <Printer size={18} />
                            Print
                        </button>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center gap-2"
                        >
                            <X size={18} />
                            Close
                        </button>
                    </div>
                </div>

                {/* Preview Area */}
                <div className="flex-1 overflow-auto bg-gray-200 p-8">
                    <div className="max-w-[794px] mx-auto bg-white shadow-lg">
                        <div ref={contentRef}>
                            <style>{`
                @media print {
                  @page {
                    size: A4 portrait;
                    margin: 15mm;
                  }
                  
                  .page {
  position: relative;
  padding: 40px;
  min-height: 1100px;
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
                  grid-template-columns: repeat(3, 1fr);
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

                            {loading ? (
                                <div className="p-8 space-y-3">
                                    {[1, 2, 3, 4].map((i) => (
                                        <div
                                            key={i}
                                            className="h-6 bg-gray-200 rounded animate-pulse"
                                        />
                                    ))}
                                </div>
                            ) : (
                                pages.map((pagePayments, pageIndex) => {
                                    const isFirst = pageIndex === 0;
                                    const isLast = pageIndex === pages.length - 1;

                                    return (
                                        <div className="page" key={pageIndex}>
                                            {isFirst && (
                                                <>
                                                    <header>
                                                        <div className="brand">
                                                            {logo && <img src={logo} alt="Logo" />}
                                                            <span>Payment History</span>
                                                        </div>
                                                        <div>
                                                            <strong style={{ fontSize: "16px", color: themeColor }}>
                                                                {stockInfo.raw_material}
                                                            </strong>
                                                            <div style={{ fontSize: "11px" }}>
                                                                Generated: {new Date().toLocaleDateString()}
                                                            </div>
                                                        </div>
                                                    </header>

                                                    {/* Supplier Info */}
                                                    {payments[0] && (
                                                        <div className="supplier-info">
                                                            <div style={{ marginBottom: "6px" }}>
                                                                <strong>Supplier:</strong> {payments[0].supplier.name}
                                                            </div>
                                                            <div style={{ marginBottom: "6px" }}>
                                                                <strong>Company:</strong> {payments[0].supplier.company_name || "N/A"}
                                                            </div>
                                                            <div style={{ marginBottom: "6px" }}>
                                                                <strong>Phone:</strong> {payments[0].supplier.phone || "N/A"}
                                                            </div>
                                                            <div>
                                                                <strong>Batch No:</strong> {stockInfo.batch_no || "N/A"}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Summary */}
                                                    {/* <div className="summary-section">
                                                        <div className="summary-item">
                                                            <div className="summary-label">Total Credit</div>
                                                            <div className="summary-value text-green">
                                                                {formatCurrency(totalCr)}
                                                            </div>
                                                        </div>
                                                        <div className="summary-item">
                                                            <div className="summary-label">Total Debit</div>
                                                            <div className="summary-value text-red">
                                                                {formatCurrency(totalDr)}
                                                            </div>
                                                        </div>
                                                        <div className="summary-item">
                                                            <div className="summary-label">Final Outstanding</div>
                                                            <div className="summary-value text-orange">
                                                                {formatCurrency(Math.abs(finalOutstanding))}
                                                            </div>
                                                        </div>
                                                    </div> */}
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
                                                        <th style={{ width: "13%" }}>Action By</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {pagePayments.map((payment, idx) => (
                                                        <tr key={idx}>
                                                            <td>{formatDate(payment.date)}</td>
                                                            <td style={{ fontSize: "9px" }}>{payment.remarks || "-"}</td>
                                                            <td className="center" style={{ fontWeight: "bold" }}>
                                                                {payment.stock?.imported_quantity || "-"}
                                                            </td>
                                                            <td className="number">
                                                                {payment.dr > 0 ? (
                                                                    <span className="text-red" style={{ fontWeight: "bold" }}>
                                                                        {formatCurrency(payment.dr)}
                                                                    </span>
                                                                ) : (
                                                                    <span style={{ color: "#999" }}>-</span>
                                                                )}
                                                            </td>
                                                            <td className="number">
                                                                {payment.cr > 0 ? (
                                                                    <span className="text-green" style={{ fontWeight: "bold" }}>
                                                                        {formatCurrency(payment.cr)}
                                                                    </span>
                                                                ) : (
                                                                    <span style={{ color: "#999" }}>-</span>
                                                                )}
                                                            </td>
                                                            <td className="number">
                                                                <span className="text-orange" style={{ fontWeight: "bold" }}>
                                                                    {formatCurrency(Math.abs(payment.outstanding))}
                                                                </span>
                                                            </td>
                                                            <td style={{ fontSize: "9px" }}>
                                                                {payment.action_by?.name || "-"}
                                                            </td>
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
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StockPaymentHistoryPrintModal;
