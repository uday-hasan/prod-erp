"use client";

import { useEffect } from "react";

import useMeta from "@/hooks/useMeta";
import { MaterialStockExpenseItem, ProductStockExpenseItem } from "@/hooks/reports/useGetSupplierProductExpense";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useCheckPermission from "@/hooks/useCheckPermission";

type SubjectField = {
  label: string;
  value?: string | number | null;
};

type PrintSupplierExpensesProps = {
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
};

const safeText = (value?: string | number | null) => {
  if (value === null || value === undefined) {
    return "N/A";
  }
  return String(value);
};

const formatDate = (dateString: string | null) => {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString();
  } catch {
    return "N/A";
  }
};

export const PrintSupplierExpenses = ({
  open,
  onClose,
  materialExpenses,
  productExpenses,
  dateRange,
  reportTitle = "Supplier Product Expense Report",
  subjectDetails,
}: PrintSupplierExpensesProps) => {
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

  useEffect(() => {
    if (!open) return;
    if ((!materialExpenses || materialExpenses.length === 0) && (!productExpenses || productExpenses.length === 0)) {
      onClose();
      return;
    }

    const materialTotal = materialExpenses.reduce((sum, item) => sum + item.total_price, 0);
    const productTotal = productExpenses.reduce((sum, item) => sum + item.total_price, 0);
    const grandTotal = materialTotal + productTotal;

    const themeColor = baseColor?.meta_value || "#f97316";
    const safeReportTitle = reportTitle.replace(/['"]/g, "").replace(/\s+/g, "_");
    const safeDateRange = dateRange.replace(/['"]/g, "").replace(/\s+/g, "_");
    const pdfFilename = `${safeReportTitle}_${safeDateRange}.pdf`;

    const subjectHtml = subjectDetails
      ? `
        <section class="subject-card">
          <h3>${subjectDetails.title}</h3>
          <div class="subject-grid">
            ${subjectDetails.fields
        .map(
          (field) => `
              <div class="subject-field">
                <span class="label">${field.label}</span>
                <span class="value">${safeText(field.value)}</span>
              </div>
            `
        )
        .join("")}
          </div>
        </section>
      `
      : "";

    const materialTableHtml = materialExpenses.length > 0 ? `
      <h3 class="section-title">Material Stock Expenses</h3>
      <table>
        <thead>
          <tr>
            <th>Batch No</th>
            <th>Invoice No</th>
            <th>Imported Date</th>
            <th class="number">Quantity</th>
            <th>Unit</th>
            <th class="number">Unit Price</th>
            <th class="number">Due</th>
            <th class="number">Total Price</th>
          </tr>
        </thead>
        <tbody>
          ${materialExpenses
        .map(
          (item) => `
            <tr>
              <td>${safeText(item.batch_no)}</td>
              <td>${safeText(item.invoice_no)}</td>
              <td>${formatDate(item.imported_date)}</td>
              <td class="number">${item.imported_quantity}</td>
              <td>${safeText(item.measurement_unit?.name)}</td>
              <td class="number">${formatCurrency(item.unit_price)}</td>
              <td class="number">${formatCurrency(item.due_amount)}</td>
              <td class="number">${formatCurrency(item.total_price)}</td>
            </tr>
          `
        )
        .join("")}
        </tbody>
        <tfoot>
          <tr class="total-row">
            <td colspan="7" style="text-align:right;font-weight:700;">Total</td>
            <td class="number">${formatCurrency(materialTotal)}</td>
          </tr>
        </tfoot>
      </table>
    ` : "";

    const productTableHtml = productExpenses.length > 0 ? `
      <h3 class="section-title">Product Stock Expenses</h3>
      <table>
        <thead>
          <tr>
            <th>Batch No</th>
            <th>Invoice No</th>
            <th>Imported Date</th>
            <th class="number">Quantity</th>
            <th>Unit</th>
            <th class="number">Unit Price</th>
            <th class="number">Total Price</th>
          </tr>
        </thead>
        <tbody>
          ${productExpenses
        .map(
          (item) => `
            <tr>
              <td>${safeText(item.batch_no)}</td>
              <td>${safeText(item.invoice_no)}</td>
              <td>${formatDate(item.imported_date)}</td>
              <td class="number">${item.imported_quantity}</td>
              <td>${safeText(item.measurement_unit?.name)}</td>
              <td class="number">${formatCurrency(item.unit_price)}</td>
              <td class="number">${formatCurrency(item.total_price)}</td>
            </tr>
          `
        )
        .join("")}
        </tbody>
        <tfoot>
          <tr class="total-row">
            <td colspan="6" style="text-align:right;font-weight:700;">Total</td>
            <td class="number">${formatCurrency(productTotal)}</td>
          </tr>
        </tfoot>
      </table>
    ` : "";



    const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>${reportTitle}</title>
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
          }

          header {
            padding-bottom: 20px;
            border-bottom: 3px solid ${themeColor};
            margin-bottom: 24px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }

          .brand {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
          }

          .brand h1 {
            font-size: 26px;
            color: ${themeColor};
            margin-bottom: 4px;
            text-transform: uppercase;
          }

          .brand img {
            width: 120px;
            height: auto;
            object-fit: contain;
            margin-bottom: 4px;
          }

          .brand span {
            font-size: 13px;
            color: ${themeColor};
            font-weight: 600;
            letter-spacing: 0.06em;
            margin-top: 2px;
            text-transform: uppercase;
          }

          .meta {
            text-align: right;
            font-size: 12px;
          }

          .meta strong {
            display: block;
            color: ${themeColor};
            font-size: 18px;
            margin-bottom: 4px;
          }

          .subject-card {
            border: 2px solid ${themeColor};
            border-radius: 12px;
            padding: 16px;
            margin-bottom: 20px;
          }

          .subject-card h3 {
            color: ${themeColor};
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            font-size: 13px;
          }

          .subject-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 12px;
            font-size: 12px;
          }

          .subject-field .label {
            display: block;
            color: #777;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          .subject-field .value {
            font-weight: 600;
            color: #333;
          }

          .content {
            flex: 1;
            margin-bottom: 40px;
          }

          .section-title {
            color: ${themeColor};
            font-size: 16px;
            margin: 24px 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
          }

          th, td {
            border: 1.4px solid ${themeColor};
            padding: 8px;
            font-size: 11px;
          }

          th {
            background: #fff5e8;
            color: ${themeColor};
            text-transform: uppercase;
            letter-spacing: 0.1em;
          }

          td.number, th.number {
            text-align: right;
          }

          .total-row td {
            font-weight: 700;
            background: #fff9f2;
          }

          .summary-card {
            border: 2px solid ${themeColor};
            border-radius: 12px;
            padding: 16px;
            margin-top: 24px;
          }

          .summary-card h3 {
            color: ${themeColor};
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            font-size: 13px;
          }

          .summary-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 16px;
          }

          .summary-item {
            text-align: center;
            padding: 12px;
            background: #fff9f2;
            border-radius: 8px;
          }

          .summary-item.total {
            background: ${themeColor}15;
            border: 2px solid ${themeColor};
          }

          .summary-item .label {
            display: block;
            color: #777;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 4px;
          }

          .summary-item .value {
            font-weight: 700;
            color: ${themeColor};
            font-size: 18px;
          }

          footer {
            margin-top: 24px;
            padding-top: 16px;
            border-top: 2px solid ${themeColor};
            font-size: 11px;
            display: flex;
            justify-content: space-between;
            color: #555;
          }

          footer strong {
            color: ${themeColor};
            display: block;
            margin-bottom: 4px;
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

        <header>
          <div class="brand">
            <img src="${websiteLogo?.meta_value}" alt="${companyName?.meta_key}" />
            <span>${reportTitle}</span>
          </div>
          <div class="meta">
            <strong>${dateRange}</strong>
            <span>${materialExpenses.length + productExpenses.length} records</span>
          </div>
        </header>

        <main class="content">
          ${subjectHtml}
          ${materialTableHtml}
          ${productTableHtml}
        </main>

        <footer>
          <div>
            <strong>Address</strong>
            ${address?.meta_value || "N/A"}
          </div>
          <div>
            <strong>Contact</strong>
            ${contact?.meta_value || "N/A"}
          </div>
          <div>
            <strong>Email</strong>
            ${companyEmail?.meta_value || "N/A"}
          </div>
          <div>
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

    const printWindow = window.open("", "_blank", "width=1550,height=1350");
    if (!printWindow) {
      alert("Popup blocked!");
      onClose();
      return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    onClose();
  }, [open, materialExpenses, productExpenses, dateRange, reportTitle, subjectDetails, companyName, baseColor, address, contact, companyEmail, websiteLogo, website, onClose]);

  return null;
};

