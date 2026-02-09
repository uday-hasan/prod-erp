"use client";

import React, { useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import useMeta from "@/hooks/useMeta";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";

type MaterialStockItem = {
  id: number;
  raw_material: string;
  supplier: string;
  supplier_info: {
    company_name?: string;
  };
  unit_price: number;
  available_quantity: number;
  imported_quantity: number;
  total_price: number;
  due_amount: number;
  paid_amount: number;
  batch_no: string;
  measurement_unit: string;
  imported_date: string;
  expired_date: string;
  is_approved: boolean;
  is_canceled: boolean;
};

type PrintMaterialStockProps = {
  open: boolean;
  onClose: () => void;
  stocks: any[];
  dateRange: string;
  reportTitle?: string;
  firstPageQuantity?: number;
  otherPageQuantity?: number;
};

const PrintMaterialStock = ({
  open,
  onClose,
  stocks,
  dateRange,
  reportTitle = "Production Material Stock Report",
  firstPageQuantity = 12,
  otherPageQuantity = 15,
}: PrintMaterialStockProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  const ITEMS_FIRST_PAGE = firstPageQuantity;
  const ITEMS_OTHER_PAGES = otherPageQuantity;

  const { checkAccess } = useCheckPermission();
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });

  const themeColor =
    meta.find((m) => m.meta_key === "Invoice Base Color")?.meta_value ||
    "#f97316";

  const companyName = meta.find(
    (m) => m.meta_key === "Company Name"
  )?.meta_value;
  const address = meta.find(
    (m) => m.meta_key === "Company Address"
  )?.meta_value;
  const contact = meta.find((m) => m.meta_key === "Contact")?.meta_value;
  const email = meta.find((m) => m.meta_key === "Email")?.meta_value;
  const website = meta.find((m) => m.meta_key === "Website")?.meta_value;
  const logo = meta.find((m) => m.meta_key === "Website Logo")?.meta_value;

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${reportTitle.replace(/\s+/g, "_")}_${dateRange}`,
  });

  if (!open || !stocks.length) return null;

  // Filter approved and canceled stocks
  const approvedStocks = stocks.filter((s) => s.is_approved && !s.is_canceled);
  const canceledStocks = stocks.filter((s) => s.is_canceled);

  // Calculate totals
  const totals = approvedStocks.reduce(
    (acc, s) => {
      acc.initialTotal += Number(s.total_price || 0);
      acc.currentTotal += s.available_quantity * Number(s.unit_price);
      acc.due += Number(s.due_amount || 0);
      return acc;
    },
    { initialTotal: 0, currentTotal: 0, due: 0 }
  );

  const canceledTotal = canceledStocks.reduce(
    (acc, s) => acc + Number(s.total_price || 0),
    0
  );

  // Pagination
  const pages: MaterialStockItem[][] = [];
  const STOCKS = approvedStocks;

  if (STOCKS.length <= ITEMS_FIRST_PAGE) {
    pages.push(STOCKS);
  } else {
    pages.push(STOCKS.slice(0, ITEMS_FIRST_PAGE));
    let index = ITEMS_FIRST_PAGE;
    while (index < STOCKS.length) {
      pages.push(STOCKS.slice(index, index + ITEMS_OTHER_PAGES));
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
          <div className="mx-auto bg-white shadow-lg max-w-[1123px]">
            <div ref={printRef}>
              <style>{`
                @media print {
                  @page {
                    size: A4 landscape;
                    margin: 15mm;
                  }
                  
                  .page {
                    position: relative;
                    padding: 40px;
                    padding-bottom: 120px;
                    min-height: 794px;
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
                  min-height: 790px;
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
                  font-size: 10px;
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

              {pages.map((pageStocks, pageIndex) => {
                const isFirst = pageIndex === 0;
                const isLast = pageIndex === pages.length - 1;

                return (
                  <div className="page" key={pageIndex}>
                    {isFirst && (
                      <header>
                        <div className="brand">
                          {logo && <img src={logo} alt="Company Logo" />}
                          <span>{reportTitle}</span>
                        </div>
                        <div>
                          <strong>{dateRange}</strong>
                          <div>{approvedStocks.length} material stocks</div>
                        </div>
                      </header>
                    )}

                    <table>
                      <thead>
                        <tr>
                          <th>Raw Material</th>
                          <th>Supplier</th>
                          <th>Batch No</th>
                          <th>Unit</th>
                          <th className="number">Unit Price</th>
                          <th className="number">Avl. Qty</th>
                          <th className="number">Imp. Qty</th>
                          <th>Date</th>
                          <th className="number">Current</th>
                          <th className="number">Initial</th>
                          <th className="number">Due</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageStocks.map((stock, i) => {
                          const currentValue =
                            stock.available_quantity * Number(stock.unit_price);
                          return (
                            <tr key={i}>
                              <td>{stock.raw_material}</td>
                              <td>
                                {(stock.supplier_info?.company_name || "N/A") +
                                  " - " +
                                  stock.supplier}
                              </td>
                              <td>{stock.batch_no}</td>
                              <td>{stock.measurement_unit}</td>
                              <td className="number">
                                {formatCurrency(String(stock.unit_price))}
                              </td>
                              <td className="number">
                                {stock.available_quantity}
                              </td>
                              <td className="number">
                                {stock.imported_quantity}
                              </td>
                              <td>
                                {new Date(
                                  stock.imported_date
                                ).toLocaleDateString()}
                              </td>
                              <td className="number">
                                {formatCurrency(String(currentValue))}
                              </td>
                              <td className="number">
                                {formatCurrency(String(stock.total_price))}
                              </td>
                              <td className="number">
                                {formatCurrency(String(stock.due_amount))}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>

                      {isLast && (
                        <tfoot>
                          <tr>
                            <td colSpan={8} style={{ textAlign: "right" }}>
                              <strong>Totals (Approved)</strong>
                            </td>
                            <td className="number">
                              {formatCurrency(String(totals.currentTotal))}
                            </td>
                            <td className="number">
                              {formatCurrency(String(totals.initialTotal))}
                            </td>
                            <td className="number">
                              {formatCurrency(String(totals.due))}
                            </td>
                          </tr>
                          <tr>
                            <td colSpan={8} style={{ textAlign: "right" }}>
                              <strong>Canceled Amount</strong>
                            </td>
                            <td colSpan={3} className="number">
                              {formatCurrency(String(canceledTotal))}
                            </td>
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

export default PrintMaterialStock;
