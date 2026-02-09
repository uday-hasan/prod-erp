"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SalaryType } from "@/hooks/human-resource/useGetSalaries";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ViewSalaryDetailsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salary: SalaryType | null;
}

const ViewSalaryDetails = ({
  open,
  onOpenChange,
  salary,
}: ViewSalaryDetailsProps) => {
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

  if (!salary) return null;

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

  const getStatusBadgeClassForPrint = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "approved":
        return "background: #f97316; color: white;";
      case "pending":
        return "background: #fed7aa; color: #9a3412;";
      case "rejected":
      case "cancelled":
        return "background: #fee2e2; color: #991b1b;";
      default:
        return "background: #ffedd5; color: #9a3412;";
    }
  };

  const handlePrint = () => {
    if (!salary) return;

    const printWindow = window.open("", "_blank", "width=1550,height=1350");
    if (!printWindow) {
      alert("Popup blocked! Please allow popups for this site.");
      return;
    }

    const themeColor = baseColor?.meta_value || "#f97316";
    const salaryMonth = salary.issue_date
      ? new Date(salary.issue_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
      })
      : "N/A";
    const pdfFilename = `Salary_Details_${salary.id}_${salaryMonth.replace(/\s+/g, "_")}.pdf`;

    // Generate table HTML for salary details
    const generateTableRows = () => {
      let rows = "";

      // Salary Information
      rows += `
        <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
          <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
            Salary Information
          </td>
        </tr>
        <tr>
          <td style="padding: 10px; font-weight: 600; color: #555; width: 30%;">Amount</td>
          <td style="padding: 10px; color: ${themeColor}; font-weight: 700;">${formatCurrency(salary.issued_salary.toString())}</td>
        </tr>
        <tr>
          <td style="padding: 10px; font-weight: 600; color: #555;">Salary Month</td>
          <td style="padding: 10px; color: #333;">${salaryMonth}</td>
        </tr>
        <tr>
          <td style="padding: 10px; font-weight: 600; color: #555;">Status</td>
          <td style="padding: 10px;">
            <span style="display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 600; text-transform: uppercase; ${getStatusBadgeClassForPrint(salary.status)}">
              ${salary.status}
            </span>
          </td>
        </tr>
      `;

      // Employee Information
      if (salary.employee) {
        rows += `
          <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
            <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
              Employee Information
            </td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: 600; color: #555;">Name</td>
            <td style="padding: 10px; color: #333; font-weight: 600;">${salary.employee.name || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: 600; color: #555;">Designation</td>
            <td style="padding: 10px; color: #333;">${salary.employee.designation || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: 600; color: #555;">Username</td>
            <td style="padding: 10px; color: #333;">${salary.employee.username || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: 600; color: #555;">Email</td>
            <td style="padding: 10px; color: #333; word-break: break-all;">${salary.employee.email || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: 600; color: #555;">Phone</td>
            <td style="padding: 10px; color: #333;">${salary.employee.phone || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: 600; color: #555;">Status</td>
            <td style="padding: 10px;">
              <span style="display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 600; text-transform: uppercase; ${getStatusBadgeClassForPrint(salary.employee.status || "")}">
                ${salary.employee.status || "N/A"}
              </span>
            </td>
          </tr>
        `;

        if (salary.employee.salary_amount) {
          rows += `
            <tr>
              <td style="padding: 10px; font-weight: 600; color: #555;">Base Salary</td>
              <td style="padding: 10px; color: ${themeColor}; font-weight: 700;">${formatCurrency(salary.employee.salary_amount.toString())}</td>
            </tr>
          `;
        }

        // Personal Information
        if (salary.employee.dob || salary.employee.gender) {
          rows += `
            <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
              <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
                Personal Information
              </td>
            </tr>
          `;
          if (salary.employee.dob) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Date of Birth</td>
                <td style="padding: 10px; color: #333;">${new Date(salary.employee.dob).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}</td>
              </tr>
            `;
          }
          if (salary.employee.gender) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Gender</td>
                <td style="padding: 10px; color: #333; text-transform: uppercase;">${salary.employee.gender}</td>
              </tr>
            `;
          }
        }

        // Address Information
        if (
          salary.employee.street_address ||
          salary.employee.thana ||
          salary.employee.district ||
          salary.employee.division ||
          salary.employee.country ||
          salary.employee.post_code
        ) {
          rows += `
            <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
              <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
                Address Information
              </td>
            </tr>
          `;
          if (salary.employee.street_address) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Street Address</td>
                <td style="padding: 10px; color: #333;">${salary.employee.street_address}</td>
              </tr>
            `;
          }
          if (salary.employee.thana) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Thana</td>
                <td style="padding: 10px; color: #333;">${salary.employee.thana}</td>
              </tr>
            `;
          }
          if (salary.employee.district) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">District</td>
                <td style="padding: 10px; color: #333;">${salary.employee.district}</td>
              </tr>
            `;
          }
          if (salary.employee.division) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Division</td>
                <td style="padding: 10px; color: #333;">${salary.employee.division}</td>
              </tr>
            `;
          }
          if (salary.employee.country) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Country</td>
                <td style="padding: 10px; color: #333;">${salary.employee.country}</td>
              </tr>
            `;
          }
          if (salary.employee.post_code) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Post Code</td>
                <td style="padding: 10px; color: #333;">${salary.employee.post_code}</td>
              </tr>
            `;
          }
        }

        // Employment Information
        if (salary.employee.joining_date || salary.employee.leaving_date) {
          rows += `
            <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
              <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
                Employment Information
              </td>
            </tr>
          `;
          if (salary.employee.joining_date) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Joining Date</td>
                <td style="padding: 10px; color: #333;">${new Date(salary.employee.joining_date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}</td>
              </tr>
            `;
          }
          if (salary.employee.leaving_date) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Leaving Date</td>
                <td style="padding: 10px; color: #333;">${new Date(salary.employee.leaving_date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}</td>
              </tr>
            `;
          }
        }

        // Identification Documents
        if (
          salary.employee.nid ||
          salary.employee.nid_number ||
          salary.employee.passport ||
          salary.employee.passport_number ||
          salary.employee.driving ||
          salary.employee.driving_number
        ) {
          rows += `
            <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
              <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
                Identification Documents
              </td>
            </tr>
          `;
          if (salary.employee.nid || salary.employee.nid_number) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">NID</td>
                <td style="padding: 10px; color: #333;">${salary.employee.nid === "yes" ? `Yes - ${salary.employee.nid_number || "N/A"}` : salary.employee.nid || "No"}</td>
              </tr>
            `;
          }
          if (salary.employee.passport || salary.employee.passport_number) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Passport</td>
                <td style="padding: 10px; color: #333;">${salary.employee.passport === "yes" ? `Yes - ${salary.employee.passport_number || "N/A"}` : salary.employee.passport || "No"}</td>
              </tr>
            `;
          }
          if (salary.employee.driving || salary.employee.driving_number) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Driving License</td>
                <td style="padding: 10px; color: #333;">${salary.employee.driving === "yes" ? `Yes - ${salary.employee.driving_number || "N/A"}` : salary.employee.driving || "No"}</td>
              </tr>
            `;
          }
        }

        // Emergency Contact
        if (salary.employee.parent || salary.employee.parent_phone) {
          rows += `
            <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
              <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
                Emergency Contact
              </td>
            </tr>
          `;
          if (salary.employee.parent) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Parent/Guardian</td>
                <td style="padding: 10px; color: #333;">${salary.employee.parent}</td>
              </tr>
            `;
          }
          if (salary.employee.parent_phone) {
            rows += `
              <tr>
                <td style="padding: 10px; font-weight: 600; color: #555;">Parent Phone</td>
                <td style="padding: 10px; color: #333;">${salary.employee.parent_phone}</td>
              </tr>
            `;
          }
        }
      }

      // Approval Information
      if (salary.approved_by_user) {
        rows += `
          <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
            <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
              Approval Information
            </td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: 600; color: #555;">Approved By</td>
            <td style="padding: 10px; color: #333; font-weight: 600;">${salary.approved_by_user.name || "N/A"}</td>
          </tr>
        `;
        if (salary.approved_by_user.email) {
          rows += `
            <tr>
              <td style="padding: 10px; font-weight: 600; color: #555;">Approver Email</td>
              <td style="padding: 10px; color: #333; word-break: break-all;">${salary.approved_by_user.email}</td>
            </tr>
          `;
        }
      }

      // Timestamps
      rows += `
        <tr style="background: #fff7ed; border-top: 2px solid ${themeColor};">
          <td colspan="2" style="padding: 12px; font-weight: 700; color: #333; border-bottom: 2px solid ${themeColor};">
            Timestamps
          </td>
        </tr>
        <tr>
          <td style="padding: 10px; font-weight: 600; color: #555;">Created At</td>
          <td style="padding: 10px; color: #333;">${new Date(salary.created_at).toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })}</td>
        </tr>
        <tr>
          <td style="padding: 10px; font-weight: 600; color: #555;">Last Updated</td>
          <td style="padding: 10px; color: #333;">${new Date(salary.updated_at).toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })}</td>
        </tr>
      `;

      return rows;
    };

    const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Salary Details</title>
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

      td {
        border: 1px solid #e5e7eb;
        padding: 10px;
        font-size: 12px;
        color: #444;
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
            <img src="${websiteLogo?.meta_value || ""}" alt="${companyName?.meta_key || "Company"}" />
            <div class="section-name">Salary Details</div>
          </div>
        </div>
        <div class="header-meta">
          <div class="period-label">Salary Month</div>
          <div class="period-value">${salaryMonth}</div>
          <div class="header-title">Salary Details Report</div>
        </div>
      </header>

      <main class="content">
        <table>
          <tbody>
            ${generateTableRows()}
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-3xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="border-b border-orange-100 px-6 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-gray-900">
              Salary Details
            </DialogTitle>
            <Button
              onClick={handlePrint}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </div>
        </DialogHeader>

        <div className="px-6 ">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">

              <tbody className="bg-white divide-y divide-gray-200">
                {/* Salary Information */}
                <tr className="bg-orange-50/30">
                  <td colSpan={2} className="px-4 pb-3 font-semibold text-gray-900 border-b border-orange-100">
                    Salary Information
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">
                    Amount
                  </td>
                  <td className="px-4 py-3 text-sm text-orange-600 font-bold">
                    {formatCurrency(salary.issued_salary.toString())}
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">
                    Salary Month
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {salary.issue_date
                      ? new Date(salary.issue_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                      })
                      : "N/A"}
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">
                    Status
                  </td>
                  <td className="px-4 uppercase py-3 text-sm">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                        salary.status
                      )}`}
                    >
                      {salary.status}
                    </span>
                  </td>
                </tr>

                {/* Employee Information */}
                {salary.employee && (
                  <>
                    <tr className="bg-blue-50/30">
                      <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                        Employee Information
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Name
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 font-semibold">
                        {salary.employee.name || "N/A"}
                      </td>
                    </tr>
                    {/* <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Employee ID
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 font-semibold">
                        #{salary.employee.id}
                      </td>
                    </tr> */}
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Designation
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {salary.employee.designation || "N/A"}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Username
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {salary.employee.username || "N/A"}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Email
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 break-all">
                        {salary.employee.email || "N/A"}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Phone
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {salary.employee.phone || "N/A"}
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Status
                      </td>
                      <td className="px-4 py-3 text-sm  uppercase">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                            salary.employee.status
                          )}`}
                        >
                          {salary.employee.status || "N/A"}
                        </span>
                      </td>
                    </tr>
                    {salary.employee.salary_amount && (
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-700">
                          Base Salary
                        </td>
                        <td className="px-4 py-3 text-sm text-orange-600 font-bold">
                          {formatCurrency(salary.employee.salary_amount.toString())}
                        </td>
                      </tr>
                    )}

                    {/* Personal Information */}
                    {(salary.employee.dob || salary.employee.gender) && (
                      <>
                        <tr className="bg-gray-50/30">
                          <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                            Personal Information
                          </td>
                        </tr>
                        {salary.employee.dob && (
                          <tr className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-700">
                              Date of Birth
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {new Date(salary.employee.dob).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                }
                              )}
                            </td>
                          </tr>
                        )}
                        {salary.employee.gender && (
                          <tr className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-700">
                              Gender
                            </td>
                            <td className="px-4 py-3  uppercase text-sm text-gray-900">
                              {salary.employee.gender}
                            </td>
                          </tr>
                        )}
                      </>
                    )}

                    {/* Address Information */}
                    {(salary.employee.street_address ||
                      salary.employee.thana ||
                      salary.employee.district ||
                      salary.employee.division ||
                      salary.employee.country ||
                      salary.employee.post_code) && (
                        <>
                          <tr className="bg-gray-50/30">
                            <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                              Address Information
                            </td>
                          </tr>
                          {salary.employee.street_address && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Street Address
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.street_address}
                              </td>
                            </tr>
                          )}
                          {salary.employee.thana && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Thana
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.thana}
                              </td>
                            </tr>
                          )}
                          {salary.employee.district && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                District
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.district}
                              </td>
                            </tr>
                          )}
                          {salary.employee.division && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Division
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.division}
                              </td>
                            </tr>
                          )}
                          {salary.employee.country && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Country
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.country}
                              </td>
                            </tr>
                          )}
                          {salary.employee.post_code && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Post Code
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.post_code}
                              </td>
                            </tr>
                          )}
                        </>
                      )}

                    {/* Employment Information */}
                    {(salary.employee.joining_date ||
                      salary.employee.leaving_date) && (
                        <>
                          <tr className="bg-green-50/30">
                            <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                              Employment Information
                            </td>
                          </tr>
                          {salary.employee.joining_date && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Joining Date
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {new Date(
                                  salary.employee.joining_date
                                ).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </td>
                            </tr>
                          )}
                          {salary.employee.leaving_date && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Leaving Date
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {new Date(
                                  salary.employee.leaving_date
                                ).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </td>
                            </tr>
                          )}
                        </>
                      )}

                    {/* Identification Documents */}
                    {(salary.employee.nid ||
                      salary.employee.nid_number ||
                      salary.employee.passport ||
                      salary.employee.passport_number ||
                      salary.employee.driving ||
                      salary.employee.driving_number) && (
                        <>
                          <tr className="bg-purple-50/30">
                            <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                              Identification Documents
                            </td>
                          </tr>
                          {(salary.employee.nid || salary.employee.nid_number) && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                NID
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.nid === "yes"
                                  ? `Yes - ${salary.employee.nid_number || "N/A"}`
                                  : salary.employee.nid || "No"}
                              </td>
                            </tr>
                          )}
                          {(salary.employee.passport ||
                            salary.employee.passport_number) && (
                              <tr className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                  Passport
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {salary.employee.passport === "yes"
                                    ? `Yes - ${salary.employee.passport_number || "N/A"}`
                                    : salary.employee.passport || "No"}
                                </td>
                              </tr>
                            )}
                          {(salary.employee.driving ||
                            salary.employee.driving_number) && (
                              <tr className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                  Driving License
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900">
                                  {salary.employee.driving === "yes"
                                    ? `Yes - ${salary.employee.driving_number || "N/A"}`
                                    : salary.employee.driving || "No"}
                                </td>
                              </tr>
                            )}
                        </>
                      )}

                    {/* Emergency Contact */}
                    {(salary.employee.parent ||
                      salary.employee.parent_phone) && (
                        <>
                          <tr className="bg-yellow-50/30">
                            <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                              Emergency Contact
                            </td>
                          </tr>
                          {salary.employee.parent && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Parent/Guardian
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.parent}
                              </td>
                            </tr>
                          )}
                          {salary.employee.parent_phone && (
                            <tr className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">
                                Parent Phone
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {salary.employee.parent_phone}
                              </td>
                            </tr>
                          )}
                        </>
                      )}
                  </>
                )}

                {/* Approval Information */}
                {salary.approved_by_user && (
                  <>
                    <tr className="bg-green-50/30">
                      <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                        Approval Information
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        Approved By
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 font-semibold">
                        {salary.approved_by_user.name || "N/A"}
                      </td>
                    </tr>
                    {salary.approved_by_user.email && (
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-700">
                          Approver Email
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 break-all">
                          {salary.approved_by_user.email}
                        </td>
                      </tr>
                    )}
                  </>
                )}

                {/* Timestamps */}
                <tr className="bg-gray-50/30">
                  <td colSpan={2} className="px-4 py-3 font-semibold text-gray-900 border-b border-orange-100 border-t-2">
                    Timestamps
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">
                    Created At
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {new Date(salary.created_at).toLocaleString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-700">
                    Last Updated
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {new Date(salary.updated_at).toLocaleString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewSalaryDetails;

