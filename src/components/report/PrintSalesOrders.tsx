// "use client";

// import { useEffect } from "react";

// import useMeta from "@/hooks/useMeta";
// import { SalesOrderItemType } from "@/hooks/reports/useGetSalesSummary";
// import { formatCurrency } from "@/lib/fotmatCurrency";
// import useCheckPermission from "@/hooks/useCheckPermission";

// type SubjectField = {
//   label: string;
//   value?: string | number | null;
// };

// type PrintSalesOrdersProps = {
//   open: boolean;
//   onClose: () => void;
//   orders: SalesOrderItemType[];
//   dateRange: string;
//   reportTitle?: string;
//   subjectDetails?: {
//     title: string;
//     fields: SubjectField[];
//   };
// };

// const safeText = (value?: string | number | null) => {
//   if (value === null || value === undefined) {
//     return "N/A";
//   }
//   return String(value);
// };

// export const PrintSalesOrders = ({
//   open,
//   onClose,
//   orders,
//   dateRange,
//   reportTitle = "Sales Order Report",
//   subjectDetails,
// }: PrintSalesOrdersProps) => {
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
//     if (!open) return;
//     if (!orders || orders.length === 0) {
//       onClose();
//       return;
//     }

//     const totals = orders.reduce(
//       (acc, order) => {
//         acc.grandTotal += order.grand_total;
//         acc.subTotal += order.sub_total;
//         acc.discount += order.discount_amount + order.extra_discount;
//         acc.vat += order.vat_amount;
//         acc.paid += order.paid_amount;
//         acc.due += order.due_amount;
//         return acc;
//       },
//       {
//         grandTotal: 0,
//         subTotal: 0,
//         discount: 0,
//         vat: 0,
//         paid: 0,
//         due: 0,
//       }
//     );

//     const themeColor = baseColor?.meta_value || "#f97316";
//     const safeReportTitle = reportTitle.replace(/['"]/g, "").replace(/\s+/g, "_");
//     const safeDateRange = dateRange.replace(/['"]/g, "").replace(/\s+/g, "_");
//     const pdfFilename = `${safeReportTitle}_${safeDateRange}.pdf`;

//     const subjectHtml = subjectDetails
//       ? `
//         <section class="subject-card">
//           <h3>${subjectDetails.title}</h3>
//           <div class="subject-grid">
//             ${subjectDetails.fields
//         .map(
//           (field) => `
//               <div class="subject-field">
//                 <span class="label">${field.label}</span>
//                 <span class="value">${safeText(field.value)}</span>
//               </div>
//             `
//         )
//         .join("")}
//           </div>
//         </section>
//       `
//       : "";

//     const tableHtml = `
//       <table>
//         <thead>
//           <tr>
//             <th>Invoice</th>
//             <th>Date</th>
//             <th>Customer</th>
//             <th class="number">Sub Total</th>
//             <th class="number">Discount</th>
//             <th class="number">VAT</th>
//             <th class="number">Total</th>
//             <th class="number">Paid</th>
//             <th class="number">Due</th>
//           </tr>
//         </thead>
//         <tbody>
//           ${orders
//         .map(
//           (order) => `
//             <tr>
//               <td>${order.invoice_no}</td>
//               <td>${new Date(order.order_date).toLocaleDateString()}</td>
//               <td>
//                 <div style="font-weight: 600;">${order.customer?.name || 'N/A'}</div>
//                 <div style="font-size: 9px; color: #666; margin-top: 2px;">${order.customer?.phone || ''}</div>
//               </td>
//               <td class="number">${formatCurrency(order.sub_total)}</td>
//               <td class="number">${formatCurrency(order.discount_amount + order.extra_discount)}</td>
//               <td class="number">${formatCurrency(order.vat_amount)}</td>
//               <td class="number">${formatCurrency(order.grand_total)}</td>
//               <td class="number">${formatCurrency(order.paid_amount)}</td>
//               <td class="number">${formatCurrency(order.due_amount)}</td>
//             </tr>
//           `
//         )
//         .join("")}
//         </tbody>
//         <tfoot>
//   <tr class="total-row">
//     <td colspan="3" style="text-align:right;font-weight:700;">Totals</td>
//     <td class="number">${formatCurrency(totals.subTotal)}</td>
//     <td class="number">${formatCurrency(totals.discount)}</td>
//     <td class="number">${formatCurrency(totals.vat)}</td>
//     <td class="number">${formatCurrency(totals.grandTotal)}</td>
//     <td class="number">${formatCurrency(totals.paid)}</td>
//     <td class="number">${formatCurrency(totals.due)}</td>
//   </tr>
// </tfoot>

//       </table>
//     `;

//     const html = `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="UTF-8" />
//         <title>${reportTitle}</title>
//         <style>
//           @import url('https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&display=swap');

//           * {
//             margin: 0;
//             padding: 0;
//             box-sizing: border-box;
//             -webkit-print-color-adjust: exact !important;
//             print-color-adjust: exact !important;
//           }

//           html, body {
//             height: 100%;
//           }

//           body {
//             font-family: 'Arimo', Arial, sans-serif;
//             background: white;
//             color: #333;
//             padding: 40px;
//             display: flex;
//             flex-direction: column;
//           }

//           header {
//             padding-bottom: 20px;
//             border-bottom: 3px solid ${themeColor};
//             margin-bottom: 24px;
//             display: flex;
//             justify-content: space-between;
//             align-items: flex-end;
//           }

//           .brand {
//   display: flex;
//   flex-direction: column; /* stack logo + title */
//   align-items: flex-start; /* left align */
// }

//           .brand h1 {
//             font-size: 26px;
//             color: ${themeColor};
//             margin-bottom: 4px;
//             text-transform: uppercase;
//           }

//           .brand img {
//   width: 120px; /* better size for A4 */
//   height: auto;
//   object-fit: contain;
//   margin-bottom: 4px;
// }

//           .brand span {
//   font-size: 13px;
//   color: ${themeColor};
//   font-weight: 600;
//   letter-spacing: 0.06em;
//   margin-top: 2px; /* closer to logo */
//   text-transform: uppercase;
// }

//           .meta {
//             text-align: right;
//             font-size: 12px;
//           }

//           .meta strong {
//             display: block;
//             color: ${themeColor};
//             font-size: 18px;
//             margin-bottom: 4px;
//           }

//           .subject-card {
//             border: 2px solid ${themeColor};
//             border-radius: 12px;
//             padding: 16px;
//             margin-bottom: 20px;
//           }

//           .subject-card h3 {
//             color: ${themeColor};
//             margin-bottom: 12px;
//             text-transform: uppercase;
//             letter-spacing: 0.08em;
//             font-size: 13px;
//           }

//           .subject-grid {
//             display: grid;
//             grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
//             gap: 12px;
//             font-size: 12px;
//           }

//           .subject-field .label {
//             display: block;
//             color: #777;
//             font-size: 11px;
//             text-transform: uppercase;
//             letter-spacing: 0.05em;
//           }

//           .subject-field .value {
//             font-weight: 600;
//             color: #333;
//           }

//           .content {
//   flex: 1;
//   margin-bottom: 40px; /* new */
// }

//           table {
//             width: 100%;
//             border-collapse: collapse;
//           }

//           th, td {
//             border: 1.4px solid ${themeColor};
//             padding: 8px;
//             font-size: 11px;
//           }

//           th {
//             background: #fff5e8;
//             color: ${themeColor};
//             text-transform: uppercase;
//             letter-spacing: 0.1em;
//           }

//           td.number, th.number {
//             text-align: right;
//           }

//           .total-row td {
//             font-weight: 700;
//             background: #fff9f2;
//           }

//           footer {
//             margin-top: 24px;
//             padding-top: 16px;
//             border-top: 2px solid ${themeColor};
//             font-size: 11px;
//             display: flex;
//             justify-content: space-between;
//             color: #555;
//           }

//           footer strong {
//             color: ${themeColor};
//             display: block;
//             margin-bottom: 4px;
//           }

//           .action-buttons {
//             position: fixed;
//             top: 20px;
//             right: 20px;
//             display: flex;
//             gap: 12px;
//             z-index: 1000;
//           }

//           .action-btn {
//             padding: 12px 24px;
//             border: none;
//             border-radius: 8px;
//             font-size: 14px;
//             font-weight: 600;
//             cursor: pointer;
//             transition: all 0.2s;
//             box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
//             font-family: 'Arimo', Arial, sans-serif;
//           }

//           .action-btn:hover {
//             transform: translateY(-2px);
//             box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
//           }

//           .action-btn:active {
//             transform: translateY(0);
//           }

//           .btn-print {
//             background: ${themeColor};
//             color: white;
//           }

//           .btn-print:hover {
//             background: ${themeColor}dd;
//           }

//           .btn-download {
//             background: #10b981;
//             color: white;
//           }

//           .btn-download:hover {
//             background: #059669;
//           }

//           @media print {
//             .action-buttons {
//               display: none;
//             }
//           }
//         </style>
//       </head>
//       <body>
//         <div class="action-buttons">
//           <button class="action-btn btn-print" onclick="handlePrint()">Print</button>
//           <button class="action-btn btn-download" onclick="handleDownloadPDF()">Download PDF</button>
//         </div>

//         <header>
//           <div class="brand">
//   <img src="${websiteLogo?.meta_value}" alt="${companyName?.meta_key}" />
//   <span>${reportTitle}</span>
// </div>
//           <div class="meta">
//             <strong>${dateRange}</strong>
//             <span>${orders.length} orders</span>
//           </div>
//         </header>

//         <main class="content">
//           ${subjectHtml}
//           ${tableHtml}
//         </main>

//         <footer>
//           <div>
//             <strong>Address</strong>
//             ${address?.meta_value || "N/A"}
//           </div>
//           <div>
//             <strong>Contact</strong>
//             ${contact?.meta_value || "N/A"}
//           </div>
//           <div>
//             <strong>Email</strong>
//             ${companyEmail?.meta_value || "N/A"}
//           </div>
//           <div>
//             <strong>Website</strong>
//             ${website?.meta_value || "N/A"}
//           </div>
//         </footer>

//         <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
//         <script>
//           function handlePrint() {
//             window.print();
//           }

//           function handleDownloadPDF() {
//             const element = document.body;
//             const filename = '${pdfFilename}';

//             const opt = {
//               margin: [10, 10, 10, 10],
//               filename: filename,
//               image: { type: 'jpeg', quality: 0.98 },
//               html2canvas: { scale: 2, useCORS: true },
//               jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
//             };

//             html2pdf().set(opt).from(element).save();
//           }
//         </script>
//       </body>
//     </html>
//     `;

//     const printWindow = window.open("", "_blank", "width=1550,height=1350");
//     if (!printWindow) {
//       alert("Popup blocked!");
//       onClose();
//       return;
//     }

//     printWindow.document.open();
//     printWindow.document.write(html);
//     printWindow.document.close();

//     onClose();
//   }, [open, orders, dateRange, reportTitle, subjectDetails, companyName, baseColor, address, contact, companyEmail, websiteLogo, website, onClose]);

//   return null;
// };




"use client";

import React, { useEffect, useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";

import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { SalesOrderItemType } from "@/hooks/reports/useGetSalesSummary";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { Download } from "lucide-react";

type SubjectField = {
  label: string;
  value?: string | number | null;
};

type PrintSalesOrdersProps = {
  open: boolean;
  onClose: () => void;
  orders: SalesOrderItemType[];
  dateRange: string;
  reportTitle?: string;
  subjectDetails?: {
    title: string;
    fields: SubjectField[];
  };
  showProductDetails?: boolean;
  firstPageQuantity?: number;
  otherPageQuantity?: number;
  landscape?: boolean;
};

const safeText = (v?: string | number | null) =>
  v === null || v === undefined ? "N/A" : String(v);


const PrintSalesOrders = ({
  open,
  onClose,
  orders,
  dateRange,
  reportTitle = "Sales Order Report",
  subjectDetails,
  showProductDetails = false,
  firstPageQuantity, otherPageQuantity,
  landscape = false
}: PrintSalesOrdersProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  const ITEMS_FIRST_PAGE = firstPageQuantity ? firstPageQuantity : showProductDetails ? 10 : 18;
  const ITEMS_OTHER_PAGES = otherPageQuantity ? otherPageQuantity : showProductDetails ? 12 : 19;
  const isLandscape = landscape || showProductDetails;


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
      acc.sub += o.sub_total;
      acc.dis += (Number(o.discount_amount || 0) + Number(o.extra_discount || 0));
      acc.vat += o.vat_amount;
      acc.grand += o.grand_total;
      acc.paid += o.paid_amount;
      acc.due += o.due_amount;
      return acc;
    },
    { sub: 0, dis: 0, vat: 0, grand: 0, paid: 0, due: 0 }
  );

  /* ---------------- PAGINATION ---------------- */
  const pages: SalesOrderItemType[][] = [];
  // const ORDERS = Array.from({ length: 3 }).flatMap(() => orders);
  const ORDERS = orders;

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
            {/* <button
              // onClick={handleExportPdf}
              className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded"
            >
              <Download size={18} /> Download PDF
            </button> */}
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded"
            >
              <Printer size={18} /> Print
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded"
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
  padding-bottom: 120px; /* 👈 IMPORTANT */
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
                          {logo && <img src={logo} />}
                          <span>{reportTitle}</span>
                        </div>
                        <div>
                          <strong>{dateRange}</strong>
                          <div>{orders.length} orders</div>
                        </div>
                      </header>
                    )}

                    {isFirst && subjectDetails && subjectDetails.title.length > 0 && (
                      <div className="mb-4">
                        <strong>{subjectDetails.title}</strong>
                        {subjectDetails.fields.map((f, i) => (
                          <div key={i}>
                            {f.label}: {safeText(f.value)}
                          </div>
                        ))}
                      </div>
                    )}

                    <table>
                      <thead>
                        <tr>
                          <th>Invoice</th>
                          <th>Date</th>
                          {showProductDetails && (
                            <>
                              <th>Products</th>
                              <th style={{ textAlign: 'center' }}>Quantity</th>
                            </>
                          )}
                          {subjectDetails && !subjectDetails.title.toLowerCase().includes("customer") && <th>Customer</th>}
                          {subjectDetails && subjectDetails.title.toLowerCase().includes("product") && <th>Quantity</th>}
                          <th className="number">Sub</th>
                          <th className="number">Discount</th>
                          <th className="number">VAT</th>
                          <th className="number">Total</th>
                          {subjectDetails && !subjectDetails.title.toLowerCase().includes("product") && <th>Paid</th>}
                          {subjectDetails && !subjectDetails.title.toLowerCase().includes("product") && <th>Due</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {pageOrders.map((o, i) => {
                          const totalDiscount = Number(o.discount_amount ? o.discount_amount : 0) + Number(o.extra_discount ? o.extra_discount : 0)
                          return <tr key={i}>
                            <td>{o.invoice_no}</td>
                            <td>{new Date(o.order_date).toLocaleDateString()}</td>
                            {showProductDetails && (
                              <>
                                <td>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    {o.products?.map((p, idx) => (
                                      <div key={idx} style={{ fontSize: 10 }}>
                                        {p.product.name}
                                      </div>
                                    ))}
                                  </div>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                    {o.products?.map((p, idx) => (
                                      <span
                                        key={idx}
                                        style={{
                                          fontSize: 9,
                                          fontWeight: 600,
                                          background: '#0ea5e9',
                                          color: 'white',
                                          padding: '2px 8px',
                                          borderRadius: '12px',
                                          minWidth: '28px',
                                          textAlign: 'center',
                                          display: 'inline-block'
                                        }}
                                      >
                                        {p.quantity}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                              </>
                            )}
                            {
                              subjectDetails && !subjectDetails.title.toLowerCase().includes("customer") &&
                              <td>
                                <strong>{o.customer?.name || "N/A"}</strong>
                                <div style={{ fontSize: 9 }}>{o.customer?.phone}</div>
                              </td>
                            }
                            {subjectDetails && subjectDetails.title.toLowerCase().includes("product") && <td className="number">{o.total_quantity}</td>}
                            <td className="number">{formatCurrency(o.sub_total)}</td>
                            <td className="number">
                              {
                                formatCurrency(totalDiscount)
                              }
                            </td>
                            <td className="number">{formatCurrency(o.vat_amount)}</td>
                            <td className="number">{formatCurrency(o.grand_total)}</td>
                            {subjectDetails && !subjectDetails.title.toLowerCase().includes("product") && <td className="number">{formatCurrency(o.paid_amount)}</td>}
                            {subjectDetails && !subjectDetails.title.toLowerCase().includes("product") && <td className="number">{formatCurrency(o.due_amount)}</td>}
                          </tr>
                        })}
                      </tbody>

                      {isLast && (
                        <tfoot>
                          <tr>
                            <td colSpan={showProductDetails ? 5 : subjectDetails && subjectDetails.title.toLowerCase().includes("product") ? 4 : subjectDetails && subjectDetails.title.toLowerCase().includes("customer") ? 2 : subjectDetails && !subjectDetails.title.toLowerCase().includes("customer") ? 3 : subjectDetails && !subjectDetails.title.toLowerCase().includes("product") ? 3 : 2} style={{ textAlign: "right" }}>
                              Totals
                            </td>
                            <td className="number">{formatCurrency(totals.sub)}</td>
                            <td className="number">{formatCurrency(totals.dis)}</td>
                            <td className="number">{formatCurrency(totals.vat)}</td>
                            <td className="number">{formatCurrency(totals.grand)}</td>
                            {subjectDetails && !subjectDetails.title.toLowerCase().includes("product") && <td className="number">{formatCurrency(totals.paid)}</td>}
                            {subjectDetails && !subjectDetails.title.toLowerCase().includes("product") && <td className="number">{formatCurrency(totals.due)}</td>}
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

export default PrintSalesOrders;
