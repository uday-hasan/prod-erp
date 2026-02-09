"use client";
import { useEffect, useState } from "react";
import {
  useGetSalaries,
  SalaryType,
} from "@/hooks/human-resource/useGetSalaries";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { Loader2, Plus, Printer } from "lucide-react";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import SalaryUpdateForm from "./_components/SalaryUpdateForm";
import ApproveModal from "./_components/ApproveModal";
import GenerateSalary from "./_components/GenerateSalary";
import ViewSalaryDetails from "./_components/ViewSalaryDetails";
import CompleteDueModal from "./_components/CompleteDueModal";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Receipt } from "lucide-react";
import useCheckPermission from "@/hooks/useCheckPermission";
import useMeta from "@/hooks/useMeta";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { toYMD } from "@/lib/utils";
import { useSearchParams } from "next/navigation";

// TransactionModal Component
const TransactionModal = ({
  isOpen,
  onClose,
  transactions,
  employeeName,
}: {
  isOpen: boolean;
  onClose: () => void;
  transactions: SalaryType["transactions"];
  employeeName: string;
}) => {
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

  const handlePrint = () => {
    if (transactions.length === 0) return;

    const printWindow = window.open("", "_blank", "width=1550,height=1350");
    if (!printWindow) {
      alert("Popup blocked! Please allow popups for this site.");
      return;
    }

    const themeColor = baseColor?.meta_value || "#f97316";
    const safeEmployeeName = employeeName
      .replace(/['"]/g, "")
      .replace(/\s+/g, "_");
    const pdfFilename = `Transactions_${safeEmployeeName}.pdf`;

    // Calculate total amount
    const totalAmount = transactions.reduce(
      (sum, t) => sum + parseFloat(t.amount),
      0,
    );

    // Generate table rows
    const tableRows = transactions
      .map(
        (transaction) => `
        <tr>
          <td style="padding: 10px; border: 1px solid #e5e7eb;">${
            transaction.expense_date
          }</td>
          <td style="padding: 10px; border: 1px solid #e5e7eb;">${
            transaction.expense_type.name
          }</td>
          <td style="padding: 10px; border: 1px solid #e5e7eb;">
            <span style="display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 600; text-transform: uppercase; ${
              transaction.status === "paid"
                ? "background: #dcfce7; color: #166534;"
                : "background: #fef3c7; color: #92400e;"
            }">
              ${transaction.status}
            </span>
          </td>
          <td style="padding: 10px; border: 1px solid #e5e7eb; text-align: right; font-weight: 600;">${formatCurrency(
            parseFloat(transaction.amount),
          )}</td>
          <td style="padding: 10px; border: 1px solid #e5e7eb;">
            <div style="font-weight: 600;">${transaction.creator.name}</div>
            <div style="font-size: 11px; color: #666;">${
              transaction.creator.email
            }</div>
          </td>
          <td style="padding: 10px; border: 1px solid #e5e7eb;">
            ${
              transaction.approver
                ? `<div style="font-weight: 600;">${transaction.approver.name}</div>
                   <div style="font-size: 11px; color: #666;">${transaction.approver.email}</div>`
                : '<span style="color: #9ca3af;">-</span>'
            }
          </td>
        </tr>
      `,
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Transactions Report</title>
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
        max-width: 120px;
        height: auto;
        object-fit: contain;
        display: block;
        margin-bottom: 6px;
      }

      .header-branding {
        display: flex;
        align-items: center;
        gap: 15px;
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

      /* TABLE */
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 10px;
        border: 1.5px solid ${themeColor};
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
        border: 1px solid #e5e7eb;
        padding: 10px;
        font-size: 12px;
        color: #444;
      }

      tr {
        page-break-inside: avoid;
      }

      .total-row {
        background: #fff7ed;
        font-weight: 700;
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

    <div id="pdf-content">
      <!-- HEADER -->
      <header>
        <div class="header-branding">
          <div class="header-text">
            <img src="${websiteLogo?.meta_value || ""}" alt="${
              companyName?.meta_key || "Company"
            }" />
            <div class="section-name">Transactions Report</div>
          </div>
        </div>
        <div class="header-meta">
          <div class="period-label">Employee</div>
          <div class="period-value">${employeeName}</div>
          <div class="header-title">Transactions Report</div>
        </div>
      </header>

      <main class="content">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Expense Type</th>
              <th>Status</th>
              <th style="text-align: right;">Amount</th>
              <th>Creator</th>
              <th>Approver</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
            <tr class="total-row">
              <td colspan="3" style="text-align: right; padding: 12px; font-weight: 700; border-top: 2px solid ${themeColor};">
                TOTAL
              </td>
              <td style="text-align: right; padding: 12px; font-weight: 700; border-top: 2px solid ${themeColor};">
                ${formatCurrency(totalAmount.toString())}
              </td>
              <td colspan="2" style="border-top: 2px solid ${themeColor};"></td>
            </tr>
          </tbody>
        </table>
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
    </div>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    <script>
      function handlePrint() {
        window.print();
      }

      function handleDownloadPDF() {
        const element = document.getElementById('pdf-content');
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
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Transactions for {employeeName}
          </h2>
          <Button
            onClick={handlePrint}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            disabled={transactions.length === 0}
          >
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No transactions found for this salary record.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-700">
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Expense Type
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right font-semibold border-b">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Creator
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Approver
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b last:border-b-0 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 text-gray-800 whitespace-nowrap">
                        {transaction.expense_date}
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        {transaction.expense_type.name}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            transaction.status === "paid"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-800 text-right font-medium">
                        {formatCurrency(parseFloat(transaction.amount))}
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        <div>
                          <div className="font-medium">
                            {transaction.creator.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {transaction.creator.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        {transaction.approver ? (
                          <div>
                            <div className="font-medium">
                              {transaction.approver.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {transaction.approver.email}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

const Payroll = () => {
  const { checkAccess } = useCheckPermission();
  const salaryList = checkAccess("salary.list");
  const createSalary = checkAccess("salary.create");
  const deleteSalary = checkAccess("salary.delete");
  const editSalary = checkAccess("salary.update");
  const salaryApprove = checkAccess("salary.approve");

  const { user } = useSelector((state: RootState) => state.user);
  const {
    data: salaries,
    loading,
    error,
    updateSalary,
    refetch,
    page,
    setPage,
    perPage,
    total,
    handleDelete,
  } = useGetSalaries(salaryList, 20, user?.user_type === "staff");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState<SalaryType | null>(null);
  const [selectedSalaryForApprove, setSelectedSalaryForApprove] = useState<{
    id: number;
    employeeName?: string;
  } | null>(null);
  const [selectedSalaryForView, setSelectedSalaryForView] =
    useState<SalaryType | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isCompleteDueModalOpen, setIsCompleteDueModalOpen] = useState(false);
  const [selectedSalaryForDue, setSelectedSalaryForDue] =
    useState<SalaryType | null>(null);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [selectedSalaryForTransactions, setSelectedSalaryForTransactions] =
    useState<SalaryType | null>(null);
  const params = useSearchParams();

  useEffect(() => {
    const id = params.get("id");
    if (id && !loading) {
      handleView(parseInt(id));
    }
  }, [params, loading]);

  const handleView = (id: number) => {
    const salary = salaries.find((s) => s.id === id);
    if (salary) {
      setSelectedSalaryForView(salary);
      setIsViewDialogOpen(true);
    }
  };

  const handleEdit = (id: number) => {
    const salary = salaries.find((s) => s.id === id);
    if (salary) {
      setSelectedSalary(salary);
      setIsEditDialogOpen(true);
    }
  };

  const handleApproveClick = (id: number, employeeName?: string) => {
    setSelectedSalaryForApprove({ id, employeeName });
    setIsApproveModalOpen(true);
  };

  const handleCompleteDueClick = (salary: SalaryType) => {
    setSelectedSalaryForDue(salary);
    setIsCompleteDueModalOpen(true);
  };

  const handleViewTransactions = (id: number) => {
    const salary = salaries.find((s) => s.id === id);
    if (salary) {
      setSelectedSalaryForTransactions(salary);
      setIsTransactionModalOpen(true);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "approved":
        return "bg-orange-500 text-white";
      case "pending":
        return "bg-orange-200 text-orange-900";
      case "rejected":
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-orange-100 text-orange-800";
    }
  };
  if (!salaryList) {
    return <Unauthorized requiredPermission="salary.list" />;
  }
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2
            className="animate-spin text-orange-500 mx-auto mb-4"
            size={48}
          />
          <p className="text-gray-600">Loading payroll data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 text-lg font-semibold mb-2">Error</p>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Salary Management
          </h1>
          <p className="text-gray-600">
            View and manage employee salary records
          </p>
        </div>
        {createSalary && (
          <Button
            variant="primary"
            onClick={() => setIsGenerateDialogOpen(true)}
            className="shrink-0"
          >
            Generate
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
        {salaries.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No salary records found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Issued At
                </TableHead>
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Employee
                </TableHead>
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Amount
                </TableHead>
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Bonus
                </TableHead>
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Salary Month
                </TableHead>
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Status
                </TableHead>
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Approved By
                </TableHead>
                {/* <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                  Created At
                </TableHead> */}
                <TableHead className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salaries.map((salary) => (
                <TableRow key={salary.id}>
                  <TableCell className="px-3 sm:px-6 py-4">
                    {toYMD(new Date(salary.created_at))}
                  </TableCell>
                  <TableCell className="px-3 sm:px-6 py-4">
                    <div className="space-y-1">
                      <p className="font-semibold text-gray-900">
                        {salary.employee?.name || "N/A"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {salary.employee?.designation || "N/A"}
                      </p>
                      {salary.employee?.email && (
                        <p className="text-xs text-gray-400">
                          {salary.employee.email}
                        </p>
                      )}
                      {salary.employee?.phone && (
                        <p className="text-xs text-gray-400">
                          {salary.employee.phone}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="px-3 sm:px-6 py-4">
                    <div className="space-y-1 min-w-[180px]">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">Basic:</span>
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(
                            salary?.basic_salary?.toString() || "0",
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">Deduct:</span>
                        <span className="font-semibold text-red-600">
                          -
                          {formatCurrency(
                            salary?.deduct_amount?.toString() || "0",
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">Due:</span>
                        <span className="font-semibold text-orange-600">
                          {formatCurrency(
                            salary?.due_salary?.toString() || "0",
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-t pt-1">
                        <span className="text-xs font-medium text-gray-700">
                          Issued:
                        </span>
                        <span className="font-bold text-green-600">
                          {formatCurrency(
                            salary?.issued_salary?.toString() || "0",
                          )}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 sm:px-6 py-4">
                    <div className="space-y-1 min-w-[160px]">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">Bonus:</span>
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(salary?.bonus?.toString() || "0")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">
                          Commission:
                        </span>
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(
                            salary?.sales_commission?.toString() || "0",
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">
                          Incentive:
                        </span>
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(salary?.incentive?.toString() || "0")}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 sm:px-6 py-4">
                    <span className="text-gray-900">
                      {" "}
                      {new Date(salary.issue_date).toLocaleString("default", {
                        month: "long",
                      })}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 sm:px-6 py-4">
                    <span
                      className={`inline-flex capitalize px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                        salary.status,
                      )}`}
                    >
                      {salary.status}
                    </span>
                    {salary.status === "partial" &&
                      salary.is_approved === "yes" && (
                        <Button
                          variant="primary"
                          size="icon"
                          className="h-5 w-5 text-white hover:bg-orange-50 ml-1 cursor-pointer"
                          onClick={() => handleCompleteDueClick(salary)}
                        >
                          <Plus />
                        </Button>
                      )}
                  </TableCell>
                  <TableCell className="px-3 sm:px-6 py-4">
                    <span className="text-gray-900">
                      {salary.approved_by_user?.name || "N/A"}
                    </span>
                  </TableCell>
                  {/* <TableCell className="px-3 sm:px-6 py-4">
                    <span className="text-gray-600 text-sm">
                      {salary.issue_date.toString()}
                    </span>
                  </TableCell> */}
                  <TableCell className="px-3 sm:px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {salary.status.toLowerCase() === "pending" &&
                        salaryApprove && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleApproveClick(
                                salary.id,
                                salary.employee?.name,
                              )
                            }
                            className="border-green-500 text-green-600 hover:bg-green-50 "
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                        )}
                      <div className="cursor-pointer inline-block">
                        <CustomActionDropdown
                          canView={true}
                          handleView={() => handleView(salary.id)}
                          canEdit={
                            salary.status.toLowerCase() !== "paid" && editSalary
                          }
                          handleEdit={() => handleEdit(salary.id)}
                          canDelete={
                            salary.status.toLowerCase() !== "paid" &&
                            deleteSalary
                          }
                          handleDelete={() => handleDelete(salary.id)}
                        >
                          {[
                            <div
                              key="transactions"
                              onClick={() => handleViewTransactions(salary.id)}
                              className="cursor-pointer hover:bg-blue-50 focus:bg-blue-50 transition-colors group"
                            >
                              <div className="flex items-center gap-3 w-full py-1 px-2">
                                <div className="w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                                  <Receipt className="h-4 w-4 text-blue-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600">
                                  View Transactions
                                </span>
                              </div>
                            </div>,
                          ]}
                        </CustomActionDropdown>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <div className="px-8 py-4">
          <CustomPagination
            page={page}
            setPage={setPage}
            totalData={total}
            totalPages={Math.ceil(total / perPage)}
          />
        </div>
      </div>

      <SalaryUpdateForm
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        salary={selectedSalary}
        onSuccess={(updatedSalary) => {
          updateSalary(updatedSalary);
          setSelectedSalary(null);
        }}
      />

      <ApproveModal
        refetch={refetch}
        open={isApproveModalOpen}
        onOpenChange={setIsApproveModalOpen}
        salaryId={selectedSalaryForApprove?.id || null}
        employeeName={selectedSalaryForApprove?.employeeName}
        onSuccess={(updatedSalary) => {
          updateSalary(updatedSalary as SalaryType);
          setSelectedSalaryForApprove(null);
          refetch();
          window.dispatchEvent(new Event("refresh-sidebar-counts"));
        }}
      />

      <GenerateSalary
        open={isGenerateDialogOpen}
        onOpenChange={setIsGenerateDialogOpen}
        onSuccess={() => {
          refetch();
        }}
      />

      <ViewSalaryDetails
        open={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        salary={selectedSalaryForView}
      />

      <CompleteDueModal
        refetch={refetch}
        open={isCompleteDueModalOpen}
        onOpenChange={setIsCompleteDueModalOpen}
        salary={selectedSalaryForDue}
        onSuccess={(updatedSalary) => {
          updateSalary(updatedSalary);
          setSelectedSalaryForDue(null);
        }}
      />

      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        transactions={selectedSalaryForTransactions?.transactions ?? []}
        employeeName={selectedSalaryForTransactions?.employee?.name ?? ""}
      />
    </div>
  );
};

export default Payroll;
