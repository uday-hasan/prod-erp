"use client";
import React, { useEffect, useRef, useState } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { INVOICE_LOGS_API } from "@/api/api";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string;
  token: string;
  logsTotal: number;
  themeColor?: string;
  companyLogo: string;
  customer: {
    name?: string;
    phone?: string;
    email?: string;
  };
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const InvoiceLogsPrintModal: React.FC<Props> = ({
  isOpen,
  onClose,
  invoiceId,
  token,
  logsTotal,
  companyLogo,
  customer,
  themeColor = "#f97316",
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const reactToPrintFn = useReactToPrint({
    contentRef,
    documentTitle: `Invoice-History-${invoiceId}`,
  });

  /* ================= FETCH LOGS ================= */
  useEffect(() => {
    if (!isOpen) return;

    const fetchLogs = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${INVOICE_LOGS_API}?invoice_id=${invoiceId}&per_page=${logsTotal}&page=1&order_by=asc`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const result = await res.json();

        if (result.success) {
          setLogs(
            result.data.filter(
              (l: any) =>
                !["invoice updated", "status updated"].includes(
                  l.action.toLowerCase()
                )
            )
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [isOpen, invoiceId, logsTotal, token]);

  if (!isOpen) return null;

  /* ================= PAGINATION LOGIC (SAME AS INVOICE) ================= */
  const itemsPerFirstPage = 12;
  const itemsPerMiddlePage = 12;

  const pages: any[][] = [];
  const LOGS = logs;
  // const LOGS = Array.from({ length: 25 }).flatMap(() => logs);

  if (LOGS.length <= itemsPerFirstPage) {
    pages.push(LOGS);
  } else {
    pages.push(LOGS.slice(0, itemsPerFirstPage));
    let currentIndex = itemsPerFirstPage;

    while (currentIndex < LOGS.length) {
      const remaining = LOGS.length - currentIndex;
      if (remaining <= itemsPerMiddlePage) {
        pages.push(LOGS.slice(currentIndex));
        break;
      } else {
        pages.push(LOGS.slice(currentIndex, currentIndex + itemsPerMiddlePage));
        currentIndex += itemsPerMiddlePage;
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="absolute inset-6 bg-white rounded-lg shadow-xl flex flex-col max-w-7xl mx-auto">
        {/* Modal Header */}
        <div className="flex justify-between px-6 py-4 bg-gray-50 border-b">
          <h2 className="text-xl font-bold text-gray-900">
            Invoice History Preview
          </h2>
          <div className="flex gap-3">
            <button
              onClick={() => reactToPrintFn()}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
            >
              <Printer size={18} />
              Print
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="flex-1 overflow-auto bg-gray-200 p-8">
          <div className="max-w-[794px] mx-auto bg-white shadow-lg">
            <div ref={contentRef}>
              <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&display=swap');

                @media print {
                  @page { size: A4; margin: 15mm; }
                  body {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  .invoice-page {
                    page-break-after: always;
                    page-break-inside: avoid;
                  }
                  .invoice-page:last-child {
                    page-break-after: auto;
                  }
                }

                .print-container {
                  font-family: 'Arimo', Arial, sans-serif;
                  color: #333;
                }

                .invoice-page {
                  min-height: 1100px;
                  padding: 40px;
                  display: flex;
                  flex-direction: column;
                }

                table {
                  width: 100%;
                  border-collapse: collapse;
                  table-layout: fixed;
                }

                th {
                  border: 1.5px solid ${themeColor};
                  padding: 6px 8px;
                  font-size: 12px;
                  text-transform: uppercase;
                  color: ${themeColor};
                }

                td {
                  border: 1.5px solid ${themeColor};
                  padding: 6px 8px;
                  font-size: 12px;
                }
              `}</style>

              <div className="print-container">
                {pages.map((pageLogs, pageIndex) => {
                  const isFirstPage = pageIndex === 0;

                  return (
                    <div key={pageIndex} className="invoice-page">
                      {/* HEADER – FIRST PAGE ONLY */}
                      {isFirstPage && (
                        <div className="flex justify-between items-center mb-6">
                          <img
                            src={companyLogo}
                            alt="Logo"
                            style={{ width: 120 }}
                          />
                          <div className="text-right text-sm">
                            <div className="font-bold">{customer.name}</div>
                            <div>{customer.phone}</div>
                            <div>{customer.email}</div>
                          </div>
                        </div>
                      )}

                      {/* TABLE – ALL PAGES */}
                      {loading ? (
                        <div className="space-y-3">
                          {[1, 2, 3, 4].map((i) => (
                            <div
                              key={i}
                              className="h-6 bg-gray-200 rounded animate-pulse"
                            />
                          ))}
                        </div>
                      ) : (
                        <table>
                          <thead>
                            <tr>
                              <th style={{ width: "18%" }}>Date</th>
                              <th style={{ width: "34%" }}>Remarks</th>
                              <th style={{ width: "16%", textAlign: "right" }}>
                                Total
                              </th>
                              <th style={{ width: "16%", textAlign: "right" }}>
                                Paid
                              </th>
                              <th style={{ width: "16%", textAlign: "right" }}>
                                Due
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {pageLogs
                              .filter(
                                (item) =>
                                  !["updated to"].some((phrase) =>
                                    item.remarks.toLowerCase().includes(phrase)
                                  )
                              )
                              .map((log, idx) => (
                                <tr key={idx}>
                                  <td>{formatDate(log.created_at)}</td>
                                  <td>{log.remarks || "-"}</td>
                                  <td style={{ textAlign: "right" }}>
                                    {formatCurrency(log.amount)}
                                  </td>
                                  <td style={{ textAlign: "right" }}>
                                    {formatCurrency(log.paid_amount || 0)}
                                  </td>
                                  <td style={{ textAlign: "right" }}>
                                    {formatCurrency(log.due_amount || 0)}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceLogsPrintModal;
