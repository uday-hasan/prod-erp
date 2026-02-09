"use client";

import { useEffect } from "react";
import useMeta from "@/hooks/useMeta";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { ProductStockExpense } from "@/hooks/reports/useGetExpenseReport";
import { ProductStockExpenseItem } from "@/hooks/reports/useGetProductExpense";
import useCheckPermission from "@/hooks/useCheckPermission";

type PrintProductStockExpensesProps = {
  open: boolean;
  onClose: () => void;
  expenses: (ProductStockExpense | ProductStockExpenseItem)[];
  dateRange: string;
};

export const PrintProductStockExpenses = ({
  open,
  onClose,
  expenses,
  dateRange,
}: PrintProductStockExpensesProps) => {
  const { checkAccess } = useCheckPermission();
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });
  const companyName = meta.find((item) => item.meta_key === "Company Name");
  const baseColor = meta.find((item) => item.meta_key === "Invoice Base Color");
  const address = meta.find((item) => item.meta_key === "Company Address");
  const contact = meta.find((item) => item.meta_key === "Contact");
  const companyEmail = meta.find((item) => item.meta_key === "Email");
  const website = meta.find((item) => item.meta_key === "Website");
  const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");

  const getAmount = (value: string | number | null | undefined) => {
    if (value === null || value === undefined) return 0;
    if (typeof value === "number") return value;
    const parsed = parseFloat(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  useEffect(() => {
    if (!open || expenses.length === 0) {
      return;
    }

    const printWindow = window.open("", "_blank", "width=1550,height=1350");
    if (!printWindow) {
      alert("Popup blocked!");
      onClose();
      return;
    }

    const sectionHtml = `
        <div class="section">
          <div class="section-title">Product Stock Expenses</div>
          <table>
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Batch / Invoice</th>
                <th class="number">Quantity</th>
                <th class="number">Unit Price</th>
                <th class="number">Total Price</th>
                <th>Supplier</th>
              </tr>
            </thead>
            <tbody>
              ${expenses
        .map(
          (item) => `
                <tr>
                  <td>#${item.product_id}</td>
                  <td>${item.batch_no || "-"} / ${item.invoice_no || "-"}</td>
                  <td class="number">${item.imported_quantity.toLocaleString()}</td>
                  <td class="number">${formatCurrency(getAmount(item.unit_price))}</td>
                  <td class="number">${formatCurrency(getAmount(item.total_price))}</td>
                  <td>${item.supplier?.name || "-"}</td>
                </tr>
              `
        )
        .join("")}
            </tbody>
          </table>
        </div>
      `;

    const themeColor = baseColor?.meta_value || "#f97316";

    const html = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Product Stock Expenses</title>

      <style>
        @import url('https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        html, body { height: 100%; }

        body {
          font-family: 'Arimo', Arial, sans-serif;
          background: white;
          color: #333;
          padding: 40px;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        @page { size: A4; margin: 20mm; }

        header {
          padding: 20px 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 3px solid ${themeColor};
          margin-bottom: 30px;
        }
          header img {
          width: 120px; /* better size for A4 */
          height: auto;
          object-fit: contain;
          margin-bottom: 4px;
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

        .period-line {
          margin-top: 6px;
          font-size: 12px;
          color: #666;
        }

        .header-meta {
          text-align: right;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .meta-label {
          font-size: 11px;
          color: #666;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .meta-value {
          font-size: 14px;
          font-weight: 700;
          color: ${themeColor};
        }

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

        td.number {
          text-align: right;
        }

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
      </style>
    </head>

    <body>
      <header>
        <div class="header-branding">
          <div class="header-text">
            <img src="${websiteLogo?.meta_value || "/logo.png"}" alt="Logo" />
            <div class="period-line">Period: ${dateRange}</div>
          </div>
        </div>
      </header>

      <main class="content">
        ${sectionHtml}
      </main>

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

      <script>
        window.onload = () => {
          setTimeout(() => {
            window.print();
            window.close();
          }, 300);
        };
      </script>

    </body>
  </html>
  `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    onClose();
  }, [open, expenses, dateRange, companyName, baseColor, address, contact, companyEmail, onClose]);

  return null;
};

