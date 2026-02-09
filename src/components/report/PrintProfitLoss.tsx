
import { useEffect } from "react";
import useMeta from "@/hooks/useMeta";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { ProfitLossDataType } from "@/hooks/reports/useGetProfitLoss";
import useCheckPermission from "@/hooks/useCheckPermission";

export type ProfitLossSection = "orders" | "expenses" | "productExpenses";

interface PrintProfitLossProps {
  open: boolean;
  onClose: () => void;
  data: ProfitLossDataType;
  dateRange: string;
  section: ProfitLossSection | null;
  subjectDetails?: {
    name: string;
    email?: string | null;
    phone?: string | null;
    company_name?: string | null;
    address?: string | null;
    type?: string | null;
  };
}

export const PrintProfitLoss = ({
  open,
  onClose,
  data,
  dateRange,
  section,
  subjectDetails,
}: PrintProfitLossProps) => {
  const { checkAccess } = useCheckPermission();
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });
  const companyName = meta.find((item) => item.meta_key === "Company Name");
  const baseColor = meta.find((item) => item.meta_key === "Invoice Base Color");
  const address = meta.find((item) => item.meta_key === "Company Address");
  const contact = meta.find((item) => item.meta_key === "Contact");
  const companyEmail = meta.find((item) => item.meta_key === "Email");
  const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");
  const website = meta.find((item) => item.meta_key === "Website");

  const sectionLabel =
    section === "orders"
      ? "Order Report"
      : section === "expenses"
        ? "Expense Report"
        : section === "productExpenses"
          ? "Product Expense Report"
          : "";

  // Automatically trigger print when component opens
  useEffect(() => {
    if (!open || !data || !section) {
      return;
    }

    const sectionHtml = (() => {
      if (section === "orders" && data.order_list && data.order_list.length > 0) {
        // Calculate totals
        const totalGrandTotal = data.order_list.reduce((sum, order) => sum + order.grand_total, 0);
        const totalPaid = data.order_list.reduce((sum, order) => sum + order.paid_amount, 0);
        const totalDue = data.order_list.reduce((sum, order) => sum + order.due_amount, 0);

        return `
        <div class="section">
          <table>
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Date</th>
                <th class="number">Grand Total</th>
                <th class="number">Paid</th>
                <th class="number">Due</th>
              </tr>
            </thead>
            <tbody>
              ${data.order_list
            .map(
              (order) => `
                <tr>
                  <td>${order.invoice_no}</td>
                  <td>${new Date(order.order_date).toLocaleDateString()}</td>
                  <td class="number">${formatCurrency(order.grand_total)}</td>
                  <td class="number">${formatCurrency(order.paid_amount)}</td>
                  <td class="number">${formatCurrency(order.due_amount)}</td>
                </tr>
              `
            )
            .join("")}
            </tbody>
            <tfoot>
              <tr class="total-row">
                <td colspan="2" style="font-weight: 700; text-align: right;">TOTAL</td>
                <td class="number" style="font-weight: 700;">${formatCurrency(totalGrandTotal)}</td>
                <td class="number" style="font-weight: 700;">${formatCurrency(totalPaid)}</td>
                <td class="number" style="font-weight: 700;">${formatCurrency(totalDue)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      `;
      }

      if (section === "expenses" && data.expense_list && data.expense_list.length > 0) {
        return `
        <div class="section">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th class="number">Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${data.expense_list
            .map((group) =>
              group
                .map(
                  (expense) => `
                <tr>
                  <td>${new Date(expense.expense_date).toLocaleDateString()}</td>
                  <td>${expense.expense_type_name}</td>
                  <td>${expense.description}</td>
                  <td class="number">${formatCurrency(parseFloat(expense.amount))}</td>
                  <td>${expense.status}</td>
                </tr>
              `
                )
                .join("")
            )
            .join("")}
            </tbody>
          </table>
        </div>
      `;
      }

      if (section === "productExpenses" && data.product_expense_list && data.product_expense_list.length > 0) {
        return `
        <div class="section">
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Batch No</th>
                <th class="number">Quantity</th>
                <th class="number">Purchase Price</th>
                <th class="number">Total</th>
              </tr>
            </thead>
            <tbody>
              ${data.product_expense_list
            .map(
              (item) => `
                <tr>
                  <td>${item.product_name}</td>
                  <td>${item.batch_no || "-"}</td>
                  <td class="number">${item.quantity}</td>
                  <td class="number">${formatCurrency(parseFloat(item.purchase_price))}</td>
                  <td class="number">${formatCurrency(item.total)}</td>
                </tr>
              `
            )
            .join("")}
            </tbody>
          </table>
        </div>
      `;
      }

      return "";
    })();

    if (!sectionHtml) {
      onClose();
      return;
    }

    if (open && data) {
      const printWindow = window.open("", "_blank", "width=1550,height=1350");
      if (!printWindow) {
        alert("Popup blocked!");
        onClose();
        return;
      }

      const themeColor = baseColor?.meta_value || "#f97316";
      const safeReportTitle = sectionLabel.replace(/['"]/g, "").replace(/\s+/g, "_");
      const safeDateRange = dateRange.replace(/['"]/g, "").replace(/\s+/g, "_");
      const pdfFilename = `${safeReportTitle}_${safeDateRange}.pdf`;

      const html = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Profit & Loss Report</title>

      <style>
        @import url('https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        html, body {
          height: 100%;
        }

        body {
          font-family: 'Arimo', Arial, sans-serif;
          background: white;
          color: #333;
          padding: 40px;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        @page {
          size: A4;
          margin: 20mm;
        }

        /* HEADER */
        header {
          padding: 20px 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 3px solid ${themeColor};
          margin-bottom: 30px;
        }
.header-text img {
  max-width: 120px; /* adjust as needed */
  height: auto;
  object-fit: contain;
  display: block;
  margin-bottom: 6px; /* space before section title */
}
        .header-branding {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .header-logo { color: ${themeColor}; }

        .header-text h1 {
          font-size: 24px;
          font-weight: 800;
          color: ${themeColor};
          text-transform: uppercase;
        }

        .section-name {
          font-size: 13px;
          font-weight: 600;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .header-meta {
          text-align: right;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .period-label {
          font-size: 11px;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .period-value {
          font-size: 13px;
          font-weight: 600;
          color: ${themeColor};
        }

        .header-title {
          font-size: 16px;
          font-weight: 700;
          color: ${themeColor};
          text-transform: uppercase;
          line-height: 1.1;
        }

        .content {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        /* TABLES */
        .section {
          margin-bottom: 30px;
          page-break-inside: avoid;
        }

        .section-title {
          font-size: 18px;
          font-weight: 700;
          color: ${themeColor};
          margin-bottom: 10px;
          padding-bottom: 5px;
          border-bottom: 2px solid ${themeColor};
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }

        th {
          border: 1.5px solid ${themeColor} !important;
          color: ${themeColor};
          font-weight: 700;
          padding: 8px;
          font-size: 11px;
          text-transform: uppercase;
          background: #fff5e8;
          text-align: left;
        }

        td {
          border: 1.5px solid ${themeColor} !important;
          padding: 8px;
          font-size: 11px;
          color: #444;
        }

        td.number, th.number {
          text-align: right;
        }

        tr { 
          page-break-inside: avoid;
        }

        /* FOOTER */
        footer {
          margin-top: auto;
          padding-top: 20px;
          border-top: 2px solid ${themeColor};
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: #666;
        }

        .footer-section {
          flex: 1;
        }

        .footer-section strong {
          display: block;
          margin-bottom: 3px;
          color: ${themeColor};
        }

        .action-buttons {
          position: fixed;
          top: 20px;
          right: 20px;
          display: flex;
          gap: 12px;
          z-index: 1000;
        }

        .action-btn {
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          font-family: 'Arimo', Arial, sans-serif;
        }

        .action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .action-btn:active {
          transform: translateY(0);
        }

        .btn-print {
          background: ${themeColor};
          color: white;
        }

        .btn-print:hover {
          background: ${themeColor}dd;
        }

        .btn-download {
          background: #10b981;
          color: white;
        }

        .btn-download:hover {
          background: #059669;
        }

        @media print {
          .action-buttons {
            display: none;
          }
        }
      </style>
    </head>

    <body>
      <div class="action-buttons">
        <button class="action-btn btn-print" onclick="handlePrint()">Print</button>
        <button class="action-btn btn-download" onclick="handleDownloadPDF()">Download PDF</button>
      </div>

      <!-- HEADER -->
      <header>
        <div class="header-branding">
          <div class="header-text">
            <img src="${websiteLogo?.meta_value}" alt="${companyName?.meta_key}" />
            ${sectionLabel ? `<div class="section-name">${sectionLabel}</div>` : ""}
          </div>
        </div>
        <div class="header-meta">
          <div class="period-label">Period</div>
          <div class="period-value">${dateRange}</div>
          <div class="header-title">Profit & Loss Report</div>
        </div>
      </header>

      <main class="content">
        ${sectionHtml}
      </main>

      <!-- FOOTER -->
      <footer>
        <div class="footer-section">
          <strong>Address</strong>
          ${address?.meta_value || "N/A"}
        </div>
        <div class="footer-section">
          <strong>Contact</strong>
          ${contact?.meta_value || "N/A"}
        </div>
        <div class="footer-section">
          <strong>Email</strong>
          ${companyEmail?.meta_value || "N/A"}
        </div>
        <div class="footer-section">
          <strong>Website</strong>
          ${website?.meta_value || "N/A"}
        </div>
      </footer>

      <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
      <script>
        function handlePrint() {
          window.print();
        }

        function handleDownloadPDF() {
          const element = document.body;
          const filename = '${pdfFilename}';
          
          const opt = {
            margin: [10, 10, 10, 10],
            filename: filename,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
          };

          html2pdf().set(opt).from(element).save();
        }
      </script>

    </body>
  </html>
  `;

      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();

      // Close the modal after opening print window
      onClose();
    }
  }, [open, data, dateRange, onClose, companyName, baseColor, address, contact, companyEmail, websiteLogo, website, section, sectionLabel]);

  return null;
};
