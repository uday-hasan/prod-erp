"use client";
import React, { useRef } from "react";
import { Printer, X } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import {
  OrderData,
  OrderProduct,
} from "@/app/(dashboard)/invoice/list/[id]/page";
import { formatCurrency } from "@/lib/fotmatCurrency";

interface InvoicePrintProps {
  order: OrderData;
  companyInfo: {
    name: string;
    address: string;
    contact: string;
    tel: string;
    email: string;
    website: string;
    logo?: string;
    baseColor?: string;
    terms?: string;
  };
  themeColor: string;
  existingDue: number;
  isOpen: boolean;
  onClose: () => void;
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const QuantityCell: React.FC<{ item: OrderProduct }> = ({ item }) => {
  const originalQty = Number(item.quantity) + Number(item.refund_quantity || 0);

  // if (item.quantity === 0) {
  //   return (
  //     <div className="text-right">
  //       <div style={{ color: "#dc2626", fontWeight: 100 }}>Fully Refunded</div>
  //       <div style={{ fontSize: "9px", color: "#000", marginTop: "2px" }}>
  //         Ordered Quantity: {originalQty}
  //       </div>
  //     </div>
  //   );
  // }

  // if (item.refund_quantity && item.refund_quantity > 0) {
  //   return (
  //     <div className="text-right">
  //       <div>{item.quantity}</div>
  //       <div style={{ fontSize: "9px", color: "#000", marginTop: "2px" }}>
  //         Refund: {item.refund_quantity}
  //       </div>
  //     </div>
  //   );
  // }

  return <div className="text-right">{item.quantity}</div>;
};

const InvoicePreviewModal: React.FC<InvoicePrintProps> = ({
  isOpen,
  onClose,
  order,
  companyInfo,
  themeColor,
  existingDue,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const invoiceNumber = order.order_number;

  // Status Logic
  const isReturnedOrCanceled =
    order.status === "returned" || order.status === "canceled";
  const isDue = order.due_amount > 0;
  const badgeText = isReturnedOrCanceled
    ? order.status.toUpperCase()
    : isDue
    ? "DUE"
    : "PAID";
  const badgeColor = isReturnedOrCanceled
    ? "#dc2626"
    : isDue
    ? "#dc2626"
    : "#16a34a";

  const previousDue = Math.max(0, existingDue - order.due_amount);

  const reactToPrintFn = useReactToPrint({
    contentRef,
    documentTitle: `Invoice-${invoiceNumber}`,
  });

  // Pagination Logic
  // const products = order.products;
  // const products = Array.from({ length: 43 }).flatMap(() => order.products);
  const products = order.products;

  // Smart pagination: first page can hold more items, and if there's overflow,
  // we separate the grand section to a new page
  const maxItemsFirstPageWithGrand = 10; // Items that fit with grand section on first page
  const maxItemsFirstPageWithoutGrand = 16; // Items that fit on first page without grand section
  const maxItemsPerMiddlePage = 16; // Items per subsequent page (without grand)
  const maxItemsLastPageWithGrand = 8; // Items that fit with grand section on last page
  const maxItemsLastPageWithoutGrand = 16; // Items that fit on last page without grand section

  const pages: OrderProduct[][] = [];

  // If all items fit on first page with grand section, keep everything together
  if (products.length <= maxItemsFirstPageWithGrand) {
    pages.push(products);
  }
  // If items are between 11-16, put all items on first page and grand section on second page
  else if (products.length <= maxItemsFirstPageWithoutGrand) {
    pages.push(products);
    pages.push([]); // Empty page for grand section only
  }
  // If more than 16 items, distribute across multiple pages
  else {
    // First page gets max items without grand section
    pages.push(products.slice(0, maxItemsFirstPageWithoutGrand));
    let currentIndex = maxItemsFirstPageWithoutGrand;

    while (currentIndex < products.length) {
      const remainingItems = products.length - currentIndex;

      // If remaining items fit on last page with grand section
      if (remainingItems <= maxItemsLastPageWithGrand) {
        pages.push(products.slice(currentIndex));
        break;
      }
      // If remaining items are between 11-16, put them on page without grand, then empty page for grand
      else if (remainingItems <= maxItemsLastPageWithoutGrand) {
        pages.push(products.slice(currentIndex));
        pages.push([]); // Empty page for grand section only
        break;
      }
      // Otherwise, fill a complete middle page and continue
      else {
        pages.push(
          products.slice(currentIndex, currentIndex + maxItemsPerMiddlePage)
        );
        currentIndex += maxItemsPerMiddlePage;
      }
    }
  }

  if (!isOpen) return null;
  const totalDiscount = order.discount_amount;
  const itemDiscount = Math.abs(
    (order.discount_amount || 0) - (order.extra_discount || 0)
  );
  const extraDiscount = order.extra_discount || 0;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="absolute inset-0 md:inset-8 bg-white rounded-lg shadow-2xl flex flex-col max-w-7xl mx-auto my-auto h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900">Invoice Preview</h2>
          <div className="flex gap-3">
            <button
              onClick={() => reactToPrintFn()}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
            >
              <Printer size={18} />
              Print
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center gap-2"
            >
              <X size={18} />
              Close
            </button>
          </div>
        </div>

        {/* Preview Content */}
        <div className="flex-1 overflow-auto bg-gray-200 p-8">
          <div className="max-w-[794px] mx-auto bg-white shadow-lg">
            <div ref={contentRef}>
              <style>
                {`
        @import url('https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&display=swap');
        
        @media print {
            @page { 
                size: A4; 
                margin: 0 !important; /* Force browser to ignore its own margins */
            }
            body { 
                margin: 0;
                -webkit-print-color-adjust: exact !important; 
                print-color-adjust: exact !important; 
            }
            .invoice-page { 
                page-break-after: always; 
                page-break-inside: avoid; 
                break-after: page;
            }
            .invoice-page:last-child { 
                page-break-after: auto; 
            }
        }
        
        .print-container { font-family: 'Arimo', Arial, sans-serif; color: #333; }
        
        .invoice-page {
            /* Fix: Use absolute A4 dimensions so Safari cannot squish the width */
            width: 210mm;
            height: 297mm;
            position: relative;
            background: white;
            /* Move your 15mm margin here as padding so it's part of the physical page */
            padding: 10mm; 
            display: flex;
            flex-direction: column;
            box-sizing: border-box; /* Ensures padding doesn't push width over 210mm */
            margin: 0 auto;
        }

        /* --- Your Original Design Elements (Keep exactly as they were) --- */
        .header-section {
            display: flex; justify-content: space-between; align-items: center; 
            padding-bottom: 20px;  margin-bottom: 5px;
            flex-shrink: 0;
        }
        .header-branding img { width: 120px; height: auto; object-fit: contain; }
        .header-right-side { text-align: right; }
        .header-title { font-size: 32px; font-weight: 900; color: ${themeColor}; text-transform: uppercase; }
        .badge {
            display: inline-block; font-size: 14px; font-weight: 700; padding: 4px 10px;
            border: 3px solid ${badgeColor}; color: ${badgeColor}; border-radius: 4px;
            margin-right: 15px; transform: rotate(-10deg); vertical-align: middle; letter-spacing: 1px;
        }

        .info-section { 
            display: flex; justify-content: space-between; margin-bottom: 30px; gap: 40px; 
            flex-shrink: 0;
        }
        .info-col { flex: 1; }
        .section-label { font-size: 13px; font-weight: 700; color: ${themeColor}; margin-bottom: 8px; text-transform: uppercase; }
        .entity-name { font-size: 16px; font-weight: 700; color: #000; margin-bottom: 5px; }
        .entity-details p { font-size: 13px; color: #000; line-height: 1.5; margin: 2px 0; }
        
        .invoice-number-box { 
            background-color: ${themeColor} !important; color: white !important; font-size: 16px; font-weight: 700; 
            padding: 8px 15px; display: inline-block; margin-bottom: 5px; transform: skewX(-10deg); 
            -webkit-print-color-adjust: exact;
        }
        .invoice-number-box span { display: inline-block; transform: skewX(10deg); }
        .invoice-date { font-size: 13px; font-weight: 600; color: #000; padding-left: 5px; }

        .table-wrapper { flex: 1; display: flex; flex-direction: column;}
        table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        th { 
            text-align: left; padding: 5px 10px; border: 1.5px solid ${themeColor}; 
            color: ${themeColor}; font-weight: 600; font-size: 10px; text-transform: uppercase; 
        }
        td { padding: 5px; border: 1.5px solid ${themeColor}; font-size: 10px; color: #000; vertical-align: middle; }
        
        .footer-section { margin-top: auto; padding-top: 50px; flex-shrink: 0; }
        .signature-wrapper { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 0px; margin-bottom: 0px;}
        .sign-box { text-align: center; width: 250px; }
        .sign-line { border-bottom: 1px solid ${themeColor}; margin-bottom: 8px; height: 1px; }
        .sign-label { font-size: 12px; font-weight: 700; color: ${themeColor}; text-transform: uppercase; }
        .footer-decoration { width: 150px; }
        .bar { height: 10px; background-color: ${themeColor} !important; margin-bottom: 3px; transform: skewX(-20deg); -webkit-print-color-adjust: exact; }
        .bar.light { opacity: 0.5; width: 80%; }
        .bar.dark { opacity: 1; width: 100%; }

        .bottom-summary { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px;  }
        .terms-area { width: 55%; padding-right: 20px; }
        .terms-head { font-size: 12px; font-weight: 700; color: ${themeColor}; margin-bottom: 5px; }
        .terms-body { font-size: 11px; color: #000; line-height: 1.4; white-space: pre-wrap; }
        .note-body { font-size: 11px; color: #000; line-height: 1.4; font-style: italic; font-weight: 700; margin-bottom: 15px;}
        
        .totals-area { width: 40%; }
        .total-line { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 13px; color: ${themeColor}; font-weight: 600; }
        .total-line.grand { 
            background-color: ${themeColor} !important; color: white !important; 
            padding: 8px 10px; margin-top: 10px; font-weight: 800; font-size: 15px; 
            -webkit-print-color-adjust: exact;
        }
        .total-line.sub-info { color: #000; font-weight: 500; font-size: 12px; }
        .total-line.final-due { padding-top: 5px; margin-top: 5px; color: #000; font-weight: 1000; font-size: 14px;}
    `}
              </style>

              <div className="print-container">
                {pages.map((pageItems, pageIndex) => {
                  const isFirstPage = pageIndex === 0;
                  const isLastPage = pageIndex === pages.length - 1;

                  return (
                    <div key={pageIndex} className="invoice-page">
                      {/* HEADER - All Pages */}
                      <div className="header-section">
                        <div className="header-branding">
                          <img
                            src={companyInfo.logo || "/logo.png"}
                            alt="Logo"
                          />
                        </div>
                        <div className="header-right-side flex">
                          <div className="badge h-fit">{badgeText}</div>
                          <div className="header-title">INVOICE</div>
                        </div>
                      </div>

                      {/* INFO - All Pages */}
                      <div className="info-section">
                        <div className="info-col">
                          <div className="section-label">Billing From</div>
                          <div className="entity-name">{companyInfo.name}</div>
                          <div className="entity-details">
                            <p>{companyInfo.address}</p>
                            <p>
                              <strong>Contact:</strong> {companyInfo.contact}
                            </p>
                            <p>
                              <strong>Email:</strong> {companyInfo.email}
                            </p>
                            <p>
                              <strong>Tel:</strong> {companyInfo.tel}
                            </p>
                            <p>
                              <strong>Website:</strong> {companyInfo.website}
                            </p>
                          </div>
                        </div>
                        <div
                          className="info-col"
                          style={{ textAlign: "right" }}
                        >
                          <div className="section-label">Billing To</div>
                          <div className="entity-name">
                            {order.customer.company_name || "Company Name: N/A"}
                          </div>
                          <div className="entity-details">
                            <p className="">
                              <strong>Customer: </strong>
                              {order.billing?.customer_name || "N/A"}
                            </p>
                            <p>
                              <strong>Address:</strong>{" "}
                              {order.billing?.billing_address || "N/A"}
                            </p>
                            <p>
                              <strong>Tel:</strong>{" "}
                              {order.billing?.customer_phone || "N/A"}
                            </p>
                            <p>
                              <strong>Email:</strong>{" "}
                              {order.billing?.customer_email || "N/A"}
                            </p>
                          </div>
                          <div style={{ marginTop: "20px" }}>
                            <div className="invoice-number-box">
                              <span># {order.order_number}</span>
                            </div>
                            <div className="invoice-date">
                              Date: {formatDate(order.order_date)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* TABLE - All Pages */}
                      {pageItems.length > 0 ? (
                        <div className="table-wrapper">
                          <table>
                            <thead>
                              <tr>
                                <th style={{ width: "40%" }}>Description</th>
                                <th style={{ width: "8%", textAlign: "right" }}>
                                  Qty
                                </th>
                                <th
                                  style={{ width: "15%", textAlign: "right" }}
                                >
                                  Price
                                </th>
                                <th
                                  style={{ width: "10%", textAlign: "center" }}
                                >
                                  Discount
                                </th>
                                <th
                                  style={{ width: "10%", textAlign: "right" }}
                                >
                                  VAT/TAX
                                </th>
                                <th
                                  style={{ width: "17%", textAlign: "right" }}
                                >
                                  Amount
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {pageItems.map((product, idx) => {
                                const lineVat = Number(product.total_vat) || 0;
                                const lineDiscount =
                                  Number(product.total_discount) || 0;
                                const lineSubTotal =
                                  Number(product.unite_price) *
                                    product.quantity -
                                  lineDiscount +
                                  lineVat;

                                return (
                                  <tr
                                    key={idx}
                                    // We we set table row height to 50px, it will then show table properly
                                    // className="h-[50px]"
                                  >
                                    <td>
                                      {/* {product.product.name}- */}
                                      {/* {product.product.name}- */}
                                      {product.product.name}
                                    </td>
                                    <td>
                                      <QuantityCell item={product} />
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                      {formatCurrency(product.unite_price)}
                                    </td>
                                    <td style={{ textAlign: "center" }}>
                                      {Number(product.discount) > 0
                                        ? formatCurrency(lineDiscount)
                                        : "-"}
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                      {lineVat > 0
                                        ? formatCurrency(lineVat)
                                        : "-"}
                                    </td>
                                    <td style={{ textAlign: "right" }}>
                                      {formatCurrency(lineSubTotal)}
                                    </td>
                                  </tr>
                                );
                              })}
                              {/* Fill remaining rows to max capacity */}
                              {(() => {
                                let maxCapacity;

                                if (isLastPage) {
                                  // Last page with grand section can show fewer items
                                  maxCapacity = maxItemsLastPageWithGrand;
                                } else if (isFirstPage) {
                                  maxCapacity = maxItemsFirstPageWithoutGrand;
                                } else {
                                  maxCapacity = maxItemsPerMiddlePage;
                                }

                                const emptyRowsNeeded =
                                  maxCapacity - pageItems.length;

                                return emptyRowsNeeded > 0
                                  ? Array.from({ length: 0 }).map((_, idx) => (
                                      <tr key={`fill-${idx}`}>
                                        <td style={{ padding: "15px" }}>
                                          &nbsp;
                                        </td>
                                        <td style={{ padding: "15px" }}>
                                          &nbsp;
                                        </td>
                                        <td style={{ padding: "15px" }}>
                                          &nbsp;
                                        </td>
                                        <td style={{ padding: "15px" }}>
                                          &nbsp;
                                        </td>
                                        <td style={{ padding: "15px" }}>
                                          &nbsp;
                                        </td>
                                        <td style={{ padding: "15px" }}>
                                          &nbsp;
                                        </td>
                                      </tr>
                                    ))
                                  : null;
                              })()}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div style={{ flex: 1 }}></div>
                      )}

                      {/* TOTALS, TERMS & SIGNATURES - Only on Last Page */}
                      {isLastPage && (
                        <>
                          <div className="bottom-summary pt-6">
                            <div className="left-section terms-area">
                              {order.note && (
                                <div style={{ marginBottom: "5px" }}>
                                  <div className="terms-head">Note</div>
                                  <div className="note-body">{order.note}</div>
                                </div>
                              )}
                              {companyInfo.terms && (
                                <div>
                                  <div className="terms-head">
                                    Terms and Conditions
                                  </div>
                                  <div className="terms-body">
                                    {companyInfo.terms}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="totals-area">
                              <div className="total-line">
                                <span>Subtotal:</span>
                                <span style={{ color: "#333" }}>
                                  {formatCurrency(order.sub_total)}
                                </span>
                              </div>
                              {Number(order.vat_amount) > 0 && (
                                <div className="total-line">
                                  <span>Tax:</span>
                                  <span style={{ color: "#333" }}>
                                    {formatCurrency(order.vat_amount)}
                                  </span>
                                </div>
                              )}
                              {extraDiscount <= 0 &&
                                Number(order.discount_amount) > 0 && (
                                  <div className="total-line">
                                    <span>Discount:</span>
                                    <span style={{ color: "#333" }}>
                                      -{formatCurrency(order.discount_amount)}
                                    </span>
                                  </div>
                                )}
                              {extraDiscount > 0 && (
                                <div className="total-line">
                                  <span>Items Discount:</span>
                                  <span style={{ color: "#333" }}>
                                    -{formatCurrency(itemDiscount)}
                                  </span>
                                </div>
                              )}
                              {extraDiscount > 0 && (
                                <div className="total-line">
                                  <span>Extra Discount:</span>
                                  <span style={{ color: "#333" }}>
                                    -{formatCurrency(order.extra_discount)}
                                  </span>
                                </div>
                              )}
                              {extraDiscount > 0 && (
                                <div className="total-line">
                                  <span>Total Discount:</span>
                                  <span style={{ color: "#333" }}>
                                    -{formatCurrency(totalDiscount)}
                                  </span>
                                </div>
                              )}

                              <div className="total-line grand">
                                <span>TOTAL</span>
                                <span>{formatCurrency(order.grand_total)}</span>
                              </div>

                              {!isReturnedOrCanceled && (
                                <>
                                  <div
                                    className="total-line sub-info"
                                    style={{ marginTop: "10px" }}
                                  >
                                    <span>Paid Amount:</span>
                                    <span>
                                      {formatCurrency(order.paid_amount)}
                                    </span>
                                  </div>
                                  <div
                                    className="total-line sub-info"
                                    style={{ marginTop: "10px" }}
                                  >
                                    <span>Due Amount:</span>
                                    <span>
                                      {formatCurrency(order.due_amount)}
                                    </span>
                                  </div>
                                  {previousDue > 0 && (
                                    <div className="total-line sub-info">
                                      <span>Previous Due:</span>
                                      <span>{formatCurrency(previousDue)}</span>
                                    </div>
                                  )}
                                  <div className="total-line final-due">
                                    <span>TOTAL DUE:</span>
                                    <span>
                                      {formatCurrency(
                                        existingDue || order.due_amount
                                      )}
                                    </span>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="footer-section">
                            <div className="signature-wrapper">
                              <div className="footer-decoration">
                                <div className="bar light"></div>
                                <div className="bar dark"></div>
                              </div>
                              <div className="sign-box">
                                <div className="sign-line"></div>
                                <div className="sign-label">
                                  Authorized Signature
                                </div>
                              </div>
                              <div className="sign-box">
                                <div className="sign-line"></div>
                                <div className="sign-label">
                                  Customer Signature
                                </div>
                              </div>
                            </div>

                            {/* <div style={{ textAlign: 'left', fontSize: '10px', color: '#888', marginTop: '10px' }}>
                                                            Page {pageIndex + 1} of {pages.length}
                                                        </div> */}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreviewModal;
