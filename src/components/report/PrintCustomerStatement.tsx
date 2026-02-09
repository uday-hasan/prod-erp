
import { useEffect } from "react";
import useMeta from "@/hooks/useMeta";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useCheckPermission from "@/hooks/useCheckPermission";

export const PrintCustomerStatement = ({
  open,
  onClose,
  statement,
  transactions,
  monthLabel,
}: {
  open: boolean;
  onClose: () => void;
  statement: any;
  transactions: any[];
  monthLabel: string;
}) => {
  const { checkAccess } = useCheckPermission();
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });
  const companyName = meta.find((item) => item.meta_key === "Company Name");
  const baseColor = meta.find((item) => item.meta_key === "Invoice Base Color");
  const address = meta.find((item) => item.meta_key === "Company Address");
  const tel = meta.find((item) => item.meta_key === "Tel");
  const contact = meta.find((item) => item.meta_key === "Contact");
  const companyEmail = meta.find((item) => item.meta_key === "Email");
  const website = meta.find((item) => item.meta_key === "Website");
  console.log(address, tel, contact, companyEmail, website);
  // Automatically trigger print when component opens
  useEffect(() => {
    if (open && statement && transactions) {
      const printWindow = window.open("", "_blank", "width=1550,height=1350");
      if (!printWindow) {
        alert("Popup blocked!");
        onClose();
        return;
      }

      const themeColor = baseColor?.meta_value || "#f97316";

      // Pagination logic: 10 transactions per page
      const ITEMS_PER_PAGE = 18;
      const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);

      // Generate pages HTML
      let pagesHTML = '';
      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const startIdx = (pageNum - 1) * ITEMS_PER_PAGE;
        const endIdx = startIdx + ITEMS_PER_PAGE;
        const pageTransactions = transactions.slice(startIdx, endIdx);

        pagesHTML += `
        <div class="page">
          <!-- HEADER -->
          <header>
            <div class="header-branding">
              <div class="header-logo">
                <svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                </svg>
              </div>
              <div class="header-text">
                <h1>${companyName?.meta_value || "CodesOilInternational"}</h1>
              </div>
            </div>
            <div class="header-title">Customer Statement</div>
          </header>

          <div class="main-content">
            ${pageNum === 1 ? `
            <div class="row">
              <div class="box">
                <strong>Customer Information</strong><br/><br/>
                <div><strong>Name:</strong> ${statement.customer?.name}</div>
                <div><strong>Email:</strong> ${statement.customer?.email}</div>
                <div><strong>Phone:</strong> ${statement.customer?.phone}</div>
              </div>

              <div class="box">
                <strong>Statement Summary</strong><br/><br/>
                <div><strong>Opening Outstanding:</strong> ${formatCurrency(statement.opening_outstanding)}</div>
                <div><strong>Total CR:</strong> ${formatCurrency(statement.total_cr)}</div>
                <div><strong>Total DR:</strong> ${formatCurrency(statement.total_dr)}</div>
                <div><strong>Final Outstanding:</strong> ${formatCurrency(statement.final_outstanding)}</div>
              </div>
            </div>
            ` : ''}

            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Txn ID</th>
                  <th>Order No</th>
                  <th>Credit</th>
                  <th>Debit</th>
                  <th>Outstanding</th>
                </tr>
              </thead>

              <tbody>
                ${pageTransactions.map((t) => `
                  <tr>
                    <td>${t.created_at}</td>
                    <td>${t.transactionId}</td>
                    <td>${t.order?.order_number ?? "-"}</td>
                    <td>${t.cr > 0 ? formatCurrency(t.cr) : "-"}</td>
                    <td>${t.dr > 0 ? formatCurrency(t.dr) : "-"}</td>
                    <td>${formatCurrency(t.outstanding)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <footer>
            <div class="footer-left">
              <div><strong>Address:</strong> ${address || "N/A"}</div>
              <div><strong>Email:</strong> ${companyEmail || "N/A"}</div>
            </div>
            <div class="footer-right">
              <span>Page ${pageNum} of ${totalPages}</span>
            </div>
          </footer>
        </div>
        `;
      }

      const html = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>Customer Statement</title>

      <style>
        @import url('https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        body {
          font-family: 'Arimo', Arial, sans-serif;
          background: white;
          color: #333;
        }

        @page {
          size: A4;
          margin: 0;
        }

        .page {
          position: relative;
          height: 100vh;
          page-break-after: always;
          page-break-inside: avoid;
          display: flex;
          flex-direction: column;
        }

        .page:last-child {
          page-break-after: auto;
        }

        /* HEADER */
        header {
          padding: 20px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #e5e7eb;
          background: white;
          flex-shrink: 0;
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

        .header-title {
          font-size: 22px;
          font-weight: 900;
          color: ${themeColor};
          text-transform: uppercase;
        }

        /* FOOTER */
        footer {
          margin-top: auto;
          padding: 15px 40px;
          background: ${themeColor};
          color: white;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          border-top: 2px solid #e5e7eb;
          flex-shrink: 0;
        }

        .footer-left {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .footer-right {
          font-size: 12px;
          font-weight: 600;
        }

        /* MAIN BODY */
        .main-content {
          flex: 1;
          padding: 30px 40px;
          overflow: hidden;
        }

        .row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 20px;
          gap: 40px;
        }

        .box {
          flex: 1;
          border: 1.5px solid ${themeColor};
          padding: 15px;
          font-size: 13px;
        }

        .box strong {
          color: ${themeColor};
          font-size: 14px;
        }

        /* TABLE */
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
          font-size: 12px;
          text-transform: uppercase;
          background: #fff5e8;
        }

        td {
          border: 1.5px solid ${themeColor} !important;
          padding: 8px;
          font-size: 12px;
          color: #444;
        }

        td:nth-child(4),
        td:nth-child(5),
        td:nth-child(6),
        th:nth-child(4),
        th:nth-child(5),
        th:nth-child(6) {
          text-align: right;
        }

        tr { 
          page-break-inside: avoid;
        }

        tbody tr:first-child {
          page-break-before: auto;
        }

        thead { 
          display: table-header-group;
        }

        tfoot {
          display: table-footer-group;
        }
      </style>
    </head>

    <body>

      ${pagesHTML}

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

      // Close the modal after opening print window
      onClose();
    }
  }, [open, statement, transactions, monthLabel]);

  return null;
};
