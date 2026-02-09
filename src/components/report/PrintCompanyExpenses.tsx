// "use client";

// import { useEffect } from "react";
// import useMeta from "@/hooks/useMeta";
// import { ExpenseItemType } from "@/hooks/reports/useGetExpenseReport";
// import { formatCurrency } from "@/lib/fotmatCurrency";
// import useCheckPermission from "@/hooks/useCheckPermission";

// type PrintCompanyExpensesProps = {
//   open: boolean;
//   onClose: () => void;
//   expenses: ExpenseItemType[];
//   dateRange: string;
// };

// export const PrintCompanyExpenses = ({
//   open,
//   onClose,
//   expenses,
//   dateRange,
// }: PrintCompanyExpensesProps) => {
//   const { checkAccess } = useCheckPermission();
//   const listMeta = checkAccess("settings.list");
//   const { meta } = useMeta({ hasPermission: listMeta });
//   const companyName = meta.find((item) => item.meta_key === "Company Name");
//   const baseColor = meta.find((item) => item.meta_key === "Invoice Base Color");
//   const address = meta.find((item) => item.meta_key === "Company Address");
//   const contact = meta.find((item) => item.meta_key === "Contact");
//   const companyEmail = meta.find((item) => item.meta_key === "Email");
//   const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");
//   const website = meta.find((item) => item.meta_key === "Website");

//   useEffect(() => {
//     if (!open || expenses.length === 0) {
//       return;
//     }

//     const sectionHtml = `
//         <div class="section">
//           <div class="section-title">Company Expense Report</div>
//           <table>
//             <thead>
//               <tr>
//                 <th>Date</th>
//                 <th>Type</th>
//                 <th>Description</th>
//                 <th class="number">Amount</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${expenses
//         .map(
//           (expense) => `
//                 <tr>
//                   <td>${new Date(expense.expense_date).toLocaleDateString()}</td>
//                   <td>${expense.expense_type_name}</td>
//                   <td>${expense.description || "-"}</td>
//                   <td class="number">${formatCurrency(parseFloat(expense.amount))}</td>
//                 </tr>
//               `
//         )
//         .join("")}
//             </tbody>
//             <tfoot>
//               <tr class="total-row">
//                 <td colspan="3" style="font-weight:700;text-align:right;">TOTAL</td>
//                 <td class="number" style="font-weight:700;">${formatCurrency(
//           expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || "0"), 0)
//         )}</td>
//               </tr>
//             </tfoot>
//           </table>
//         </div>
//       `;

//     const printWindow = window.open("", "_blank", "width=1550,height=1350");
//     if (!printWindow) {
//       alert("Popup blocked!");
//       onClose();
//       return;
//     }

//     const themeColor = baseColor?.meta_value || "#f97316";
//     const safeReportTitle = "Company_Expense_Report";
//     const safeDateRange = dateRange.replace(/['"]/g, "").replace(/\s+/g, "_");
//     const pdfFilename = `${safeReportTitle}_${safeDateRange}.pdf`;

//     const html = `
//   <!DOCTYPE html>
//   <html>
//     <head>
//       <meta charset="UTF-8" />
//       <title>Company Expense Report</title>
// <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>

//       <style>
//         @import url('https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&display=swap');

//         * {
//           margin: 0;
//           padding: 0;
//           box-sizing: border-box;
//           -webkit-print-color-adjust: exact !important;
//           print-color-adjust: exact !important;
//         }

//         html, body {
//           height: 100%;
//         }

//         body {
//           font-family: 'Arimo', Arial, sans-serif;
//           background: white;
//           color: #333;
//           padding: 40px;
//           display: flex;
//           flex-direction: column;
//           min-height: 100vh;
//         }

//         @page {
//           size: A4;
//           margin: 20mm;
//         }

//         header {
//           padding: 20px 0;
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           border-bottom: 3px solid ${themeColor};
//           margin-bottom: 30px;
//         }

//         header img {
//           width: 120px; /* better size for A4 */
//           height: auto;
//           object-fit: contain;
//           margin-bottom: 4px;
//         }

//         .header-branding {
//           display: flex;
//           align-items: center;
//           gap: 15px;
//         }

//         .header-logo { color: ${themeColor}; }

//         .header-text h1 {
//           font-size: 24px;
//           font-weight: 800;
//           color: ${themeColor};
//           text-transform: uppercase;
//         }

//         .section-name {
//           font-size: 13px;
//           font-weight: 600;
//           color: #666;
//           text-transform: uppercase;
//           letter-spacing: 0.08em;
//         }

//         .header-meta {
//           text-align: right;
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//         }

//         .period-label {
//           font-size: 11px;
//           color: #666;
//           text-transform: uppercase;
//           letter-spacing: 0.08em;
//         }

//         .period-value {
//           font-size: 13px;
//           font-weight: 600;
//           color: ${themeColor};
//         }

//         .header-title {
//           font-size: 16px;
//           font-weight: 700;
//           color: ${themeColor};
//           text-transform: uppercase;
//           line-height: 1.1;
//         }

//         .section {
//           margin-bottom: 30px;
//           page-break-inside: avoid;
//         }

//         .section-title {
//           font-size: 18px;
//           font-weight: 700;
//           color: ${themeColor};
//           margin-bottom: 10px;
//           padding-bottom: 5px;

//         }

//         table {
//           width: 100%;
//           border-collapse: collapse;
//           margin-top: 10px;
//         }

//         th {
//           border: 1.5px solid ${themeColor} !important;
//           color: ${themeColor};
//           font-weight: 700;
//           padding: 8px;
//           font-size: 11px;
//           text-transform: uppercase;
//           background: #fff5e8;
//           text-align: left;
//         }

//         td {
//           border: 1.5px solid ${themeColor} !important;
//           padding: 8px;
//           font-size: 11px;
//           color: #444;
//         }

//         td.number, th.number {
//           text-align: right;
//         }

//         tr { 
//           page-break-inside: avoid;
//         }

//         footer {
//           margin-top: auto;
//           padding-top: 20px;
//           border-top: 2px solid ${themeColor};
//           display: flex;
//           justify-content: space-between;
//           font-size: 11px;
//           color: #666;
//         }

//         .footer-section {
//           flex: 1;
//         }

//         .footer-section strong {
//           display: block;
//           margin-bottom: 3px;
//           color: ${themeColor};
//         }

//         .action-buttons {
//           position: fixed;
//           top: 20px;
//           right: 20px;
//           display: flex;
//           gap: 12px;
//           z-index: 1000;
//         }

//         .action-btn {
//           padding: 12px 24px;
//           border: none;
//           border-radius: 8px;
//           font-size: 14px;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.2s;
//           box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
//           font-family: 'Arimo', Arial, sans-serif;
//         }

//         .action-btn:hover {
//           transform: translateY(-2px);
//           box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
//         }

//         .action-btn:active {
//           transform: translateY(0);
//         }

//         .btn-print {
//           background: ${themeColor};
//           color: white;
//         }

//         .btn-print:hover {
//           background: ${themeColor}dd;
//         }

//         .btn-download {
//           background: #10b981;
//           color: white;
//         }

//         .btn-download:hover {
//           background: #059669;
//         }

//         @media print {
//           .action-buttons {
//             display: none;
//           }
//         }
//       </style>
//     </head>

//     <body>
//       <div class="action-buttons">
//         <button class="action-btn btn-print" onclick="handlePrint()">Print</button>
//         <button class="action-btn btn-download" onclick="handleDownloadPDF()">Download PDF</button>
//       </div>

//       <header>
//         <div class="header-branding">
//           <div class="header-text">
//             <img src="${websiteLogo?.meta_value || "/logo.png"}" alt="Logo" />
//             <div class="section-name">Company Expense Report</div>
//           </div>
//         </div>
//         <div class="header-meta">
//           <div class="period-label">Period</div>
//           <div class="period-value">${dateRange}</div>
//           <div class="header-title">Expense Report</div>
//         </div>
//       </header>


//       <main class="content">
//         ${sectionHtml}
//       </main>

//       <footer>
//         <div class="footer-section">
//           <strong>Address</strong>
//           ${address?.meta_value || "N/A"}
//         </div>
//         <div class="footer-section">
//           <strong>Contact</strong>
//           ${contact?.meta_value || "N/A"}
//         </div>
//         <div class="footer-section">
//           <strong>Email</strong>
//           ${companyEmail?.meta_value || "N/A"}
//         </div>
//         <div class="footer-section">
//           <strong>Website</strong>
//           ${website?.meta_value || "N/A"}
//         </div>
//       </footer>

//       <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
//       <script>
//         function handlePrint() {
//           window.print();
//         }

//         function handleDownloadPDF() {
//           const element = document.body;
//           const filename = '${pdfFilename}';

//           const opt = {
//             margin: [10, 10, 10, 10],
//             filename: filename,
//             image: { type: 'jpeg', quality: 0.98 },
//             html2canvas: { scale: 2, useCORS: true },
//             jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
//           };

//           html2pdf().set(opt).from(element).save();
//         }
//       </script>

//     </body>
//   </html>
//   `;

//     printWindow.document.open();
//     printWindow.document.write(html);
//     printWindow.document.close();

//     onClose();
//   }, [open, expenses, dateRange, companyName, baseColor, address, contact, companyEmail, websiteLogo, website, onClose]);

//   return null;
// };



"use client";

import React, { useMemo, useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";

import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { ExpenseItemType } from "@/hooks/reports/useGetExpenseReport";
import { formatCurrency } from "@/lib/fotmatCurrency";

type PrintCompanyExpensesProps = {
  open: boolean;
  onClose: () => void;
  expenses: ExpenseItemType[];
  dateRange: string;
};

const ITEMS_FIRST_PAGE = 18;
const ITEMS_OTHER_PAGES = 26;

export const PrintCompanyExpenses = ({
  open,
  onClose,
  expenses,
  dateRange,
}: PrintCompanyExpensesProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  const { checkAccess } = useCheckPermission();
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });

  const themeColor =
    meta.find((m) => m.meta_key === "Invoice Base Color")?.meta_value ||
    "#f97316";

  const companyName =
    meta.find((m) => m.meta_key === "Company Name")?.meta_value || "";
  const address =
    meta.find((m) => m.meta_key === "Company Address")?.meta_value || "";
  const contact =
    meta.find((m) => m.meta_key === "Contact")?.meta_value || "";
  const email =
    meta.find((m) => m.meta_key === "Email")?.meta_value || "";
  const website =
    meta.find((m) => m.meta_key === "Website")?.meta_value || "";
  const logo =
    meta.find((m) => m.meta_key === "Website Logo")?.meta_value || "/logo.png";

  const reactToPrintFn = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Company-Expense-${dateRange}`,
  });

  /** ---------------- PAGINATION ---------------- */
  const pages = useMemo(() => {
    const result: ExpenseItemType[][] = [];

    if (expenses.length <= ITEMS_FIRST_PAGE) {
      result.push(expenses);
    } else {
      result.push(expenses.slice(0, ITEMS_FIRST_PAGE));
      let i = ITEMS_FIRST_PAGE;
      while (i < expenses.length) {
        result.push(expenses.slice(i, i + ITEMS_OTHER_PAGES));
        i += ITEMS_OTHER_PAGES;
      }
    }

    return result;
  }, [expenses]);

  const totalAmount = useMemo(
    () =>
      expenses.reduce(
        (sum, e) => sum + parseFloat(e.amount || "0"),
        0
      ),
    [expenses]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
      <div className="bg-white w-full max-w-7xl h-[95vh] rounded-lg shadow-xl flex flex-col">
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-100 border-b">
          <h2 className="text-lg font-bold">Company Expense Report</h2>
          <div className="flex gap-3">
            <button
              onClick={() => reactToPrintFn()}
              className="px-4 py-2 bg-blue-600 text-white rounded flex items-center gap-2"
            >
              <Printer size={16} />
              Print
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded flex items-center gap-2"
            >
              <X size={16} />
              Close
            </button>
          </div>
        </div>

        {/* PREVIEW */}
        <div className="flex-1 overflow-auto bg-gray-200 p-8">
          <div className="max-w-[794px] mx-auto bg-white shadow">
            <div ref={printRef}>
              <style>{`
                @media print {
                  @page { size: A4; margin: 15mm; }
                  body {
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                  }
                  .page { page-break-after: always; }
                  .page:last-child { page-break-after: auto; }
                }

                .page {
                  min-height: 1120px;
                  padding: 40px;
                  display: flex;
                  flex-direction: column;
                  font-family: Arial, sans-serif;
                }

                table {
                  width: 100%;
                  border-collapse: collapse;
                  font-size: 11px;
                }

                th, td {
                  border: 1.5px solid ${themeColor};
                  padding: 6px;
                }

                th {
                  color: ${themeColor};
                  font-weight: 700;
                  text-transform: uppercase;
                  background: #fff5e8;
                }

                td.number, th.number {
                  text-align: right;
                }

                tr {
                  page-break-inside: avoid;
                }
              `}</style>

              {pages.map((pageItems, pageIndex) => {
                const isFirst = pageIndex === 0;
                const isLast = pageIndex === pages.length - 1;

                return (
                  <div className="page" key={pageIndex}>
                    {/* HEADER (FIRST PAGE ONLY) */}
                    {isFirst && (
                      <header style={{ marginBottom: 30 }}>
                        <div className="flex justify-between items-center border-b-4 pb-4"
                          style={{ borderColor: themeColor }}
                        >
                          <img src={logo} alt="logo" width={120} />
                          <div className="text-right">
                            <div className="text-xs uppercase text-gray-500">
                              Period
                            </div>
                            <div
                              className="font-semibold"
                              style={{ color: themeColor }}
                            >
                              {dateRange}
                            </div>
                            <div
                              className="font-bold uppercase mt-1"
                              style={{ color: themeColor }}
                            >
                              Expense Report
                            </div>
                          </div>
                        </div>
                      </header>
                    )}

                    {/* TABLE */}
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Description</th>
                          <th className="number">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageItems.map((e, idx) => (
                          <tr key={idx}>
                            <td>
                              {new Date(e.expense_date).toLocaleDateString()}
                            </td>
                            <td>{e.expense_type_name}</td>
                            <td>{e.description || "-"}</td>
                            <td className="number">
                              {formatCurrency(parseFloat(e.amount))}
                            </td>
                          </tr>
                        ))}
                      </tbody>

                      {isLast && (
                        <tfoot>
                          <tr>
                            <td colSpan={3} style={{ fontWeight: 700 }}>
                              TOTAL
                            </td>
                            <td className="number" style={{ fontWeight: 700 }}>
                              {formatCurrency(totalAmount)}
                            </td>
                          </tr>
                        </tfoot>
                      )}
                    </table>

                    {/* FOOTER (LAST PAGE ONLY) */}
                    {isLast && (
                      <footer
                        style={{
                          marginTop: "auto",
                          paddingTop: 20,
                          borderTop: `2px solid ${themeColor}`,
                          display: "flex",
                          gap: 20,
                          fontSize: 11,
                        }}
                      >
                        <div>
                          <strong style={{ color: themeColor }}>Company</strong>
                          <div>{companyName}</div>
                          <div>{address}</div>
                        </div>
                        <div>
                          <strong style={{ color: themeColor }}>Contact</strong>
                          <div>{contact}</div>
                          <div>{email}</div>
                          <div>{website}</div>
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
