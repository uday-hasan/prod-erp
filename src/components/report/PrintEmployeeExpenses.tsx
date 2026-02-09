// "use client";

// import { useEffect } from "react";
// import useMeta from "@/hooks/useMeta";
// import { EmployeeExpenseItem } from "@/hooks/reports/useGetEmployeeExpense";
// import { IStaff } from "@/hooks/human-resource/useStaff";
// import { formatCurrency } from "@/lib/fotmatCurrency";
// import useCheckPermission from "@/hooks/useCheckPermission";

// type PrintEmployeeExpensesProps = {
//   open: boolean;
//   onClose: () => void;
//   expenses: EmployeeExpenseItem[];
//   dateRange: string;
//   staff?: IStaff | null;
// };

// export const PrintEmployeeExpenses = ({
//   open,
//   onClose,
//   expenses,
//   dateRange,
//   staff,
// }: PrintEmployeeExpensesProps) => {
//   const { checkAccess } = useCheckPermission();
//   const listMeta = checkAccess("settings.list");
//   const { meta } = useMeta({ hasPermission: listMeta });
//   const companyName = meta.find((item) => item.meta_key === "Company Name");
//   const baseColor = meta.find((item) => item.meta_key === "Invoice Base Color");
//   const address = meta.find((item) => item.meta_key === "Company Address");
//   const contact = meta.find((item) => item.meta_key === "Contact");
//   const companyEmail = meta.find((item) => item.meta_key === "Email");
//   const website = meta.find((item) => item.meta_key === "Website");
//   const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");

//   useEffect(() => {
//     if (!open || expenses.length === 0) {
//       return;
//     }

//     const sectionHtml = `
//         <div class="section">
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
//                   <td>${expense.expense_type?.name || "-"}</td>
//                   <td>${expense.description || "-"}</td>
//                   <td class="number">${formatCurrency(expense.amount)}</td>
//                 </tr>
//               `
//         )
//         .join("")}
//             </tbody>
//             <tfoot>
//               <tr class="total-row">
//                 <td colspan="3" style="font-weight:700;text-align:right;">TOTAL</td>
//                 <td class="number" style="font-weight:700;">${formatCurrency(
//           expenses.reduce((sum, exp) => sum + exp.amount, 0)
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
//     const safeReportTitle = "Employee_Expense_Report";
//     const safeDateRange = dateRange.replace(/['"]/g, "").replace(/\s+/g, "_");
//     const pdfFilename = `${safeReportTitle}_${safeDateRange}.pdf`;

//     const html = `
//   <!DOCTYPE html>
//   <html>
//     <head>
//       <meta charset="UTF-8" />
//       <title>Employee Expense Report</title>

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

//         .period-line {
//           margin-top: 6px;
//           font-size: 12px;
//           color: #666;
//         }

//         .header-meta {
//           text-align: right;
//           display: flex;
//           flex-direction: column;
//           gap: 2px;
//         }

//         .meta-label {
//           font-size: 11px;
//           color: #666;
//           letter-spacing: 0.08em;
//           text-transform: uppercase;
//         }

//         .meta-value {
//           font-size: 14px;
//           font-weight: 700;
//           color: ${themeColor};
//         }

//         .meta-sub {
//           font-size: 12px;
//           color: #666;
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
//           border-bottom: 2px solid ${themeColor};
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
//             <div class="period-line">Period: ${dateRange}</div>
//           </div>
//         </div>
//         <div class="header-meta">
//           <div class="meta-label">Employee</div>
//           <div class="meta-value">${staff?.name || "N/A"}</div>
//           ${staff?.roles?.[0]?.name ? `<div class="meta-sub">${staff.roles[0].name}</div>` : ""}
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
//   }, [open, expenses, dateRange, companyName, baseColor, address, contact, companyEmail, websiteLogo, website, staff, onClose]);

//   return null;
// };




"use client";

import React, { useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { EmployeeExpenseItem } from "@/hooks/reports/useGetEmployeeExpense";
import { IStaff } from "@/hooks/human-resource/useStaff";
import { formatCurrency } from "@/lib/fotmatCurrency";

type PrintEmployeeExpensesProps = {
  open: boolean;
  onClose: () => void;
  expenses: EmployeeExpenseItem[];
  dateRange: string;
  staff?: IStaff | null;
};

const ITEMS_FIRST_PAGE = 27;
const ITEMS_OTHER_PAGES = 32;

export const PrintEmployeeExpenses = ({
  open,
  onClose,
  expenses,
  dateRange,
  staff,
}: PrintEmployeeExpensesProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  const { checkAccess } = useCheckPermission();
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });

  const themeColor =
    meta.find((m) => m.meta_key === "Invoice Base Color")?.meta_value ||
    "#f97316";

  const address = meta.find((m) => m.meta_key === "Company Address")?.meta_value;
  const contact = meta.find((m) => m.meta_key === "Contact")?.meta_value;
  const email = meta.find((m) => m.meta_key === "Email")?.meta_value;
  const logo = meta.find((m) => m.meta_key === "Website Logo")?.meta_value;

  const reactToPrintFn = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Employee-Expense-${dateRange}`,
  });

  if (!open) return null;
  const EXPENSES = expenses;
  // const EXPENSES = Array.from({ length: 28 }).flatMap(() => expenses);

  /* ---------------- PAGINATION ---------------- */
  const pages: EmployeeExpenseItem[][] = [];

  if (EXPENSES.length <= ITEMS_FIRST_PAGE) {
    pages.push(EXPENSES);
  } else {
    pages.push(EXPENSES.slice(0, ITEMS_FIRST_PAGE));
    let i = ITEMS_FIRST_PAGE;
    while (i < EXPENSES.length) {
      pages.push(EXPENSES.slice(i, i + ITEMS_OTHER_PAGES));
      i += ITEMS_OTHER_PAGES;
    }
  }

  const totalAmount = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
      <div className="bg-white w-[95vw] h-[95vh] rounded shadow-xl flex flex-col">
        {/* HEADER BAR */}
        <div className="flex justify-between items-center px-6 py-4 bg-gray-100">
          <h2 className="text-lg font-bold">Employee Expense Preview</h2>
          <div className="flex gap-3">
            <button
              onClick={() => reactToPrintFn()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded"
            >
              <Printer size={16} />
              Print
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded"
            >
              <X size={16} />
              Close
            </button>
          </div>
        </div>

        {/* PREVIEW */}
        <div className="flex-1 overflow-auto bg-gray-200 p-6">
          <div className="max-w-[794px] mx-auto bg-white shadow">
            <div ref={printRef}>
              <style>{`
                @media print {
                  @page { size: A4; margin: 15mm; }
                  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                  .page { page-break-after: always; }
                  .page:last-child { page-break-after: auto; }
                }

                .page {
                  min-height: 1100px;
                  padding: 40px;
                  padding-bottom: 20px;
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
                  background: #fff5e8;
                  color: ${themeColor};
                  text-align: left;
                }

                td.number, th.number {
                  text-align: right;
                }
              `}</style>

              {pages.map((pageItems, index) => {
                const isFirst = index === 0;
                const isLast = index === pages.length - 1;

                return (
                  <div className="page" key={index}>
                    {/* HEADER – FIRST PAGE ONLY */}
                    {isFirst && (
                      <header className="mb-6 flex justify-between items-center border-b-2 pb-4">
                        <div>
                          <img
                            src={logo || "/logo.png"}
                            alt="Logo"
                            style={{ width: 120 }}
                          />
                          <div className="text-sm text-gray-600 mt-2">
                            Period: {dateRange}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs uppercase text-gray-500">
                            Employee
                          </div>
                          <div
                            className="text-lg font-bold"
                            style={{ color: themeColor }}
                          >
                            {staff?.name || "N/A"}
                          </div>
                          {staff?.roles?.[0]?.name && (
                            <div className="text-sm text-gray-500">
                              {staff.roles[0].name}
                            </div>
                          )}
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
                        {pageItems.map((e, i) => (
                          <tr key={i}>
                            <td>
                              {new Date(e.expense_date).toLocaleDateString()}
                            </td>
                            <td>{e.expense_type?.name || "-"}</td>
                            <td>{e.description || "-"}</td>
                            <td className="number">
                              {formatCurrency(e.amount)}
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

                    {/* COMPANY INFO – LAST PAGE ONLY */}
                    {isLast && (
                      <footer className="mt-auto pt-2 border-t-2 text-xs text-gray-600 flex gap-6">
                        <div>
                          <strong style={{ color: themeColor }}>Address</strong>
                          <div>{address || "N/A"}</div>
                        </div>
                        <div>
                          <strong style={{ color: themeColor }}>Contact</strong>
                          <div>{contact || "N/A"}</div>
                        </div>
                        <div>
                          <strong style={{ color: themeColor }}>Email</strong>
                          <div>{email || "N/A"}</div>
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
