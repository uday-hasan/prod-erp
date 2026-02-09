"use client"
import React, { useState, useRef } from 'react';
import { Printer, Download, X } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import useMeta from '@/hooks/useMeta';

// Types
interface InvoiceItem {
    name: string;
    quantity: number;
    refundQuantity: number;
    price: number;
    discount: number;
    tax: number;
    total: number;
}

interface CustomerInfo {
    name: string;
    company: string;
    phone: string;
    email: string;
}

// Generate 50 dummy data items
const generateDummyData = (): InvoiceItem[] => {
    const items: InvoiceItem[] = [];
    const products = ['Laptop', 'Mouse', 'Keyboard', 'Monitor', 'Headphones', 'Webcam', 'USB Cable', 'Hard Drive', 'RAM', 'SSD'];

    for (let i = 1; i <= 5; i++) {
        const quantity = Math.floor(Math.random() * 20) + 1;
        const refundQuantity = Math.random() > 0.7 ? Math.floor(Math.random() * quantity) : 0;
        const price = Math.floor(Math.random() * 500) + 50;
        const discount = Math.floor(Math.random() * 20);
        const subtotal = price * quantity;
        const discountAmount = (subtotal * discount) / 100;
        const tax = ((subtotal - discountAmount) * 15) / 100;
        const total = subtotal - discountAmount + tax;

        items.push({
            name: `${products[i % products.length]} ${i}`,
            quantity,
            refundQuantity,
            price,
            discount,
            tax,
            total
        });
    }
    return items;
};

// Component for rendering quantity cell
const QuantityCell: React.FC<{ item: InvoiceItem }> = ({ item }) => {
    if (item.quantity === 0) {
        return (
            <div style={{ fontSize: '11px' }}>
                <div style={{ fontWeight: '600', color: '#DC2626' }}>Fully Refunded</div>
                <div style={{ color: '#6B7280', fontSize: '9px' }}>Order Qty: {item.refundQuantity}</div>
            </div>
        );
    }

    return (
        <div style={{ fontSize: '11px' }}>
            <div style={{ fontWeight: '600' }}>{item.quantity}</div>
            {item.refundQuantity > 0 && (
                <>
                    <div style={{ color: '#DC2626', fontSize: '9px' }}>Refund QTY: {item.refundQuantity}</div>
                    <div style={{ color: '#6B7280', fontSize: '9px' }}>Order Qty: {item.quantity + item.refundQuantity}</div>
                </>
            )}
        </div>
    );
};

const InvoicePrintSystem: React.FC = () => {
    const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
    const [data] = useState<InvoiceItem[]>(generateDummyData());
    const contentRef = useRef<HTMLDivElement>(null);
    const { meta } = useMeta({ hasPermission: true });
    const companyName = meta.find((item) => item.meta_key === "Company Name");
    const baseColor = meta.find((item) => item.meta_key === "Invoice Base Color");
    const address = meta.find((item) => item.meta_key === "Company Address");
    const tel = meta.find((item) => item.meta_key === "Tel");
    const contact = meta.find((item) => item.meta_key === "Contact");
    const companyEmail = meta.find((item) => item.meta_key === "Email");
    const website = meta.find((item) => item.meta_key === "Website");
    const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");
    const terms = meta.find((item) => item.meta_key === "Invoice Terms&Condition");
    const companyInfo = {
        name: companyName?.meta_value || "Codex Oil International",
        address: address?.meta_value || "Company Address",
        contact: contact?.meta_value || "+1 123-456-7890",
        tel: tel?.meta_value || "+1 987-654-3210",
        email: companyEmail?.meta_value || "hello@salford.com",
        website: website?.meta_value || "www.salfordco.com",
        terms: terms?.meta_value || "",
    };

    const themeColor = baseColor?.meta_value || "#f97316";


    const customerInfo: CustomerInfo = {
        name: "Jane Smith",
        company: "ABC Corporation",
        phone: "+880 9876-543210",
        email: "jane.smith@abc.com"
    };

    const invoiceNumber = "INV-2024-001234";
    const invoiceDate = "December 13, 2025";
    const isPaid = true;

    const calculateTotals = () => {
        const subtotal = data.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const totalDiscount = data.reduce((sum, item) => sum + ((item.price * item.quantity * item.discount) / 100), 0);
        const totalTax = data.reduce((sum, item) => sum + item.tax, 0);
        const grandTotal = data.reduce((sum, item) => sum + item.total, 0);

        return { subtotal, totalDiscount, totalTax, grandTotal };
    };

    const totals = calculateTotals();

    const reactToPrintFn = useReactToPrint({
        contentRef,
        documentTitle: `Invoice-${invoiceNumber}`,
    });

    const handleDownloadPDF = () => {
        alert('PDF download functionality would be implemented with a library like jsPDF');
    };

    // Split data into pages - 10 items for first page, 20 for others
    const itemsPerFirstPage = 13;
    const itemsPerPage = 13;
    const pages: InvoiceItem[][] = [];
    let currentIndex = 0;

    pages.push(data.slice(0, itemsPerFirstPage));
    currentIndex = itemsPerFirstPage;

    while (currentIndex < data.length) {
        pages.push(data.slice(currentIndex, currentIndex + itemsPerPage));
        currentIndex += itemsPerPage;
    }

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Main Table View */}
            <div className="max-w-7xl mx-auto bg-white rounded-lg  p-6">
                <div className="mb-6">
                    <button
                        onClick={() => setShowPrintModal(true)}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                        <Printer size={20} />
                        Print Invoice
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="border-2 p-3 text-left">Product Name</th>
                                <th className="border-2 p-3 text-left">Quantity</th>
                                <th className="border-2 p-3 text-right">Price</th>
                                <th className="border-2 p-3 text-right">Discount %</th>
                                <th className="border-2 p-3 text-right">Tax</th>
                                <th className="border-2 p-3 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((item, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    <td className="border-2 p-3">{item.name}</td>
                                    <td className="border-2 p-3"><QuantityCell item={item} /></td>
                                    <td className="border-2 p-3 text-right">${item.price.toFixed(2)}</td>
                                    <td className="border-2 p-3 text-right">{item.discount}%</td>
                                    <td className="border-2 p-3 text-right">${item.tax.toFixed(2)}</td>
                                    <td className="border-2 p-3 text-right font-semibold">${item.total.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Print Modal */}
            {showPrintModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex flex-col">
                    {/* Modal Header */}
                    <div className="bg-white border-b p-4 flex justify-between items-center ">
                        <h2 className="text-xl font-bold">Invoice Preview</h2>
                        <div className="flex gap-3">
                            <button
                                onClick={handleDownloadPDF}
                                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
                            >
                                <Download size={18} />
                                Download PDF
                            </button>
                            <button
                                onClick={() => reactToPrintFn()}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                            >
                                <Printer size={18} />
                                Print
                            </button>
                            <button
                                onClick={() => setShowPrintModal(false)}
                                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center gap-2"
                            >
                                <X size={18} />
                                Done
                            </button>
                        </div>
                    </div>

                    {/* Scrollable Print Preview Area */}
                    <div className="flex-1 overflow-auto bg-gray-200 p-8">
                        <div className="max-w-4xl mx-auto">
                            {/* Print Content */}
                            <div ref={contentRef}>
                                <style>
                                    {`
                    @media print {
                      @page {
                        size: A4;
                        margin: 15mm;
                      }
                      
                      body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                      }
                      
                      .invoice-page {
                        page-break-after: always;
                        page-break-inside: avoid;
                      }
                      
                      .invoice-page:last-child {
                        page-break-after: auto;
                      }
                    }
                    
                    @media screen {
                      .invoice-page {
                        min-height: 1100px;
                      }
                    }
                  `}
                                </style>

                                {pages.map((pageItems, pageIndex) => (
                                    <div
                                        key={pageIndex}
                                        className="invoice-page bg-white mb-8"
                                        style={{
                                            padding: '40px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            minHeight: '1100px'
                                        }}
                                    >
                                        {/* Header */}
                                        <div style={{ marginBottom: '20px', paddingBottom: '15px', borderBottom: `3px solid ${baseColor}`, flexShrink: 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                                                {/* Logo as SVG text instead of image */}
                                                <div style={{
                                                    // backgroundColor: themeColor,
                                                    color: 'white',
                                                    padding: '8px 20px',
                                                    fontWeight: 'bold',
                                                    fontSize: '18px',
                                                    borderRadius: '4px'
                                                }}>
                                                    <img src={websiteLogo?.meta_value} alt="Logo" style={{ width: '100px', height: 'auto' }} />
                                                </div>
                                                <div style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: "10px" }}>
                                                    {isPaid && (
                                                        <div style={{
                                                            display: 'inline-block',
                                                            padding: '4px 12px',
                                                            backgroundColor: '#D1FAE5',
                                                            color: '#065F46',
                                                            borderRadius: '15px',
                                                            fontSize: '11px',
                                                            fontWeight: '600',
                                                            // marginBottom: '6px'
                                                        }}>
                                                            PAID
                                                        </div>
                                                    )}
                                                    <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: themeColor, margin: 0 }}>INVOICE</h1>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                                                <div>
                                                    <h3 style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', margin: '0 0 8px 0' }}>{companyInfo.name}</h3>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>{companyInfo.address}</p>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>Tel: {companyInfo.tel}</p>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>Contact: {companyInfo.contact}</p>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>Email: {companyInfo.email}</p>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>Website: {companyInfo.website}</p>
                                                </div>

                                                <div style={{ textAlign: 'right' }}>
                                                    <h3 style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', margin: '0 0 8px 0' }}>Bill To:</h3>
                                                    <p style={{ fontSize: '11px', fontWeight: '600', margin: '2px 0' }}>{customerInfo.name}</p>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>{customerInfo.company}</p>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>{customerInfo.phone}</p>
                                                    <p style={{ fontSize: '11px', color: '#4B5563', margin: '2px 0' }}>{customerInfo.email}</p>
                                                    <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #E5E7EB' }}>
                                                        <p style={{ fontSize: '11px', margin: '2px 0' }}><strong>Invoice #:</strong> {invoiceNumber}</p>
                                                        <p style={{ fontSize: '11px', margin: '2px 0' }}><strong>Date:</strong> {invoiceDate}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Content Area - Grows to fill space */}
                                        <div style={{ flex: '1', display: 'flex', flexDirection: 'column' }}>
                                            {/* Product Table */}
                                            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', fontSize: '11px' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: themeColor, color: 'white' }}>
                                                        <th style={{ padding: '8px', textAlign: 'left', border: 'none' }}>Product</th>
                                                        <th style={{ padding: '8px', textAlign: 'left', border: 'none' }}>Quantity</th>
                                                        <th style={{ padding: '8px', textAlign: 'right', border: 'none' }}>Price</th>
                                                        <th style={{ padding: '8px', textAlign: 'right', border: 'none' }}>Discount</th>
                                                        <th style={{ padding: '8px', textAlign: 'right', border: 'none' }}>Tax</th>
                                                        <th style={{ padding: '8px', textAlign: 'right', border: 'none' }}>Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {pageItems.map((item, index) => (
                                                        <tr key={index} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                                            <td style={{ padding: '8px' }}>{item.name}</td>
                                                            <td style={{ padding: '8px' }}><QuantityCell item={item} /></td>
                                                            <td style={{ padding: '8px', textAlign: 'right' }}>${item.price.toFixed(2)}</td>
                                                            <td style={{ padding: '8px', textAlign: 'right' }}>{item.discount}%</td>
                                                            <td style={{ padding: '8px', textAlign: 'right' }}>${item.tax.toFixed(2)}</td>
                                                            <td style={{ padding: '8px', textAlign: 'right', fontWeight: '600' }}>${item.total.toFixed(2)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>

                                            {/* Totals and terms only on last page */}
                                            {pageIndex === pages.length - 1 && (
                                                <div style={{ marginTop: 'auto', marginBottom: '20px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px' }}>
                                                        <div style={{ width: '50%' }}>
                                                            <h4 style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '12px' }}>Terms & Conditions:</h4>
                                                            <p style={{ fontSize: '10px', color: '#4B5563', lineHeight: '1.5', margin: 0 }}>{companyInfo.terms}</p>
                                                        </div>

                                                        <div style={{ width: '50%' }}>
                                                            <div style={{ backgroundColor: '#F9FAFB', padding: '15px', borderRadius: '6px' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '11px' }}>
                                                                    <span>Subtotal:</span>
                                                                    <span>${totals.subtotal.toFixed(2)}</span>
                                                                </div>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '11px' }}>
                                                                    <span>Discount:</span>
                                                                    <span style={{ color: '#DC2626' }}>-${totals.totalDiscount.toFixed(2)}</span>
                                                                </div>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '11px' }}>
                                                                    <span>Tax:</span>
                                                                    <span>${totals.totalTax.toFixed(2)}</span>
                                                                </div>
                                                                <div style={{
                                                                    display: 'flex',
                                                                    justifyContent: 'space-between',
                                                                    paddingTop: '12px',
                                                                    borderTop: '2px solid #D1D5DB',
                                                                    fontWeight: 'bold',
                                                                    fontSize: '16px',
                                                                    color: themeColor
                                                                }}>
                                                                    <span>Grand Total:</span>
                                                                    <span>${totals.grandTotal.toFixed(2)}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer - appears on every page */}
                                        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #E5E7EB', flexShrink: 0 }}>
                                            {/* Signature Section - only on last page, in footer */}
                                            {pageIndex === pages.length - 1 && (
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #E5E7EB' }}>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ borderTop: '1px solid #9CA3AF', paddingTop: '8px', width: '180px' }}>
                                                            <p style={{ fontSize: '11px', fontWeight: '600', margin: 0 }}>Customer Signature</p>
                                                        </div>
                                                    </div>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ borderTop: '1px solid #9CA3AF', paddingTop: '8px', width: '180px' }}>
                                                            <p style={{ fontSize: '11px', fontWeight: '600', margin: 0 }}>Authorized Signature</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Footer text */}
                                            <div style={{ textAlign: 'center', fontSize: '10px', color: '#6B7280' }}>
                                                <p style={{ margin: '2px 0' }}>Thank you for your business!</p>
                                                <p style={{ margin: '2px 0' }}>{companyInfo.email} | {companyInfo.tel} | {companyInfo.website}</p>
                                                <p style={{ marginTop: '6px', fontSize: '9px', margin: '6px 0 0 0' }}>Page {pageIndex + 1} of {pages.length}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoicePrintSystem;