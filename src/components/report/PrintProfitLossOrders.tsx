"use client";

import React, { useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";

import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";

type SubjectField = {
    label: string;
    value?: string | number | null;
};

export type ProfitLossOrder = {
    order_id: number;
    invoice_no: string;
    order_date: string;
    total_grand_total?: number;
    grand_total?: number;
    paid_amount?: number;
    due_amount?: number;
    total_purchase_amount?: number;
    profit?: number;
    total_quantity?: number
};

type PrintProfitLossOrdersProps = {
    open: boolean;
    onClose: () => void;
    orders: ProfitLossOrder[];
    dateRange: string;
    reportTitle?: string;
    subjectDetails?: {
        title: string;
        fields: SubjectField[];
    };
    firstPageQuantity?: number;
    otherPageQuantity?: number;
    landscape?: boolean;
    printFor?: "sales-person" | "customer" | "product";
};

const safeText = (v?: string | number | null) =>
    v === null || v === undefined ? "N/A" : String(v);

const PrintProfitLossOrders = ({
    open,
    onClose,
    orders,
    dateRange,
    reportTitle = "Profit & Loss Orders Report",
    subjectDetails,
    firstPageQuantity,
    otherPageQuantity,
    landscape = false,
    printFor = "product"
}: PrintProfitLossOrdersProps) => {
    const printRef = useRef<HTMLDivElement>(null);

    const ITEMS_FIRST_PAGE = firstPageQuantity || 15;
    const ITEMS_OTHER_PAGES = otherPageQuantity || 22;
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

    if (!open || !orders.length) return null;

    /* ---------------- TOTALS ---------------- */
    const totals = orders.reduce(
        (acc, o) => {
            acc.grand += o?.total_grand_total || 0;
            acc.purchase += o?.total_purchase_amount || 0;
            acc.profit += o?.profit || 0;
            acc.grandTotal += o?.grand_total || 0;
            acc.paid += o?.paid_amount || 0;
            acc.due += o?.due_amount || 0;
            return acc;
        },
        { grand: 0, purchase: 0, profit: 0, grandTotal: 0, paid: 0, due: 0 }
    );

    /* ---------------- PAGINATION ---------------- */
    const pages: ProfitLossOrder[][] = [];
    const ORDERS = orders;
    // const ORDERS = Array.from({ length: 30 }).flatMap(() => orders);

    if (ORDERS.length <= ITEMS_FIRST_PAGE) {
        pages.push(ORDERS);
    } else {
        pages.push(ORDERS.slice(0, ITEMS_FIRST_PAGE));
        let index = ITEMS_FIRST_PAGE;
        while (index < ORDERS.length) {
            pages.push(ORDERS.slice(index, index + ITEMS_OTHER_PAGES));
            index += ITEMS_OTHER_PAGES;
        }
    }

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

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
  }

  th, td {
    border: 1.4px solid ${themeColor};
    padding: 6px;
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

                            {pages.map((pageOrders, pageIndex) => {
                                const isFirst = pageIndex === 0;
                                const isLast = pageIndex === pages.length - 1;

                                return (
                                    <div className="page" key={pageIndex}>
                                        {isFirst && (
                                            <header>
                                                <div className="brand">
                                                    {logo && <img src={logo} alt="Logo" />}
                                                    <span>{reportTitle}</span>
                                                </div>
                                                <div>
                                                    <strong>{dateRange}</strong>
                                                    <div>{orders.length} orders</div>
                                                </div>
                                            </header>
                                        )}

                                        {isFirst && subjectDetails && (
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

                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Invoice No</th>
                                                    <th>Date</th>
                                                    {printFor === "product" && <th>Quantity</th>}
                                                    <th className="number">Grand Total</th>
                                                    {printFor !== "product" && <th className="number">Paid</th>}
                                                    {printFor !== "product" && <th className="number">Due</th>}
                                                    {printFor === "product" && <th className="number">Purchase</th>}
                                                    {printFor === "product" && <th className="number">Profit/Loss</th>}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {pageOrders.map((o, i) => (
                                                    <tr key={i}>
                                                        <td>{o.invoice_no}</td>
                                                        <td>{new Date(o.order_date).toLocaleDateString()}</td>
                                                        {printFor === "product" && <td className="number">{o.total_quantity}</td>}
                                                        {printFor === "product" && <td className="number">{formatCurrency(o?.total_grand_total || 0)}</td>}
                                                        {printFor !== "product" && <td className="number">{formatCurrency(o?.grand_total || 0)}</td>}
                                                        {printFor !== "product" && <td className="number">{formatCurrency(o?.paid_amount || 0)}</td>}
                                                        {printFor !== "product" && <td className="number">{formatCurrency(o?.due_amount || 0)}</td>}
                                                        {printFor === "product" && <td className="number">{formatCurrency(o?.total_purchase_amount || 0)}</td>}
                                                        {printFor === "product" && <td className={`p-3 text-right font-semibold ${(o?.profit || 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                            {formatCurrency(o?.profit || 0)}
                                                        </td>}
                                                    </tr>
                                                ))}
                                            </tbody>

                                            {isLast && (
                                                <tfoot>
                                                    <tr>
                                                        <td colSpan={printFor === "product" ? 3 : 2} style={{ textAlign: "right" }}>
                                                            Totals
                                                        </td>
                                                        {printFor === "product" && <td className="number">{formatCurrency(totals.grand)}</td>}
                                                        {printFor !== "product" && <td className="number">{formatCurrency(totals.grandTotal)}</td>}
                                                        {printFor === "product" && <td className="number">{formatCurrency(totals.purchase)}</td>}
                                                        {printFor !== "product" && <td className="number">{formatCurrency(totals.paid)}</td>}
                                                        {printFor !== "product" && <td className="number">{formatCurrency(totals.due)}</td>}
                                                        {printFor === "product" && <td className={`p-3 text-right font-semibold ${(totals.profit || 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                            {formatCurrency(totals.profit || 0)}
                                                        </td>}
                                                    </tr>
                                                </tfoot>
                                            )}
                                        </table>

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

export default PrintProfitLossOrders;
