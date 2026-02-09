"use client";
import React, { useRef } from 'react';
import { Printer, X } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { formatCurrency } from '@/lib/fotmatCurrency';

// Types
interface SupplierTransaction {
    id: number;
    supplier: {
        id: number;
        name: string;
        phone: string;
        company_name: string;
    };
    stock: {
        id: number;
        raw_material: string;
        imported_quantity: number;
    };
    date: string;
    amount: string;
    type: string;
    cr: number;
    dr: number;
    outstanding: number;
    opening_outstanding: number;
    action_by: {
        id: number;
        name: string;
        username: string;
        phone: string;
        email: string;
    };
    remarks: string;
    created_at: string;
}

interface SupplierTransactionsPrintProps {
    transactions: SupplierTransaction[];
    supplier: {
        name: string;
        email?: string;
        phone: string;
        company_name?: string;
        address?: string;
    };
    companyInfo: {
        name: string;
        address: string;
        contact: string;
        tel: string;
        email: string;
        website: string;
        logo?: string;
    };
    isOpen: boolean;
    onClose: () => void;
}

const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

const SupplierTransactionsPrintView: React.FC<SupplierTransactionsPrintProps> = ({
    isOpen,
    onClose,
    transactions,
    supplier,
    companyInfo
}) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const themeColor = "#ea580c"; // Orange-600 to match SuppliersManager

    const reactToPrintFn = useReactToPrint({
        contentRef,
        documentTitle: `Supplier-Transactions-${supplier.name}`,
    });

    // Pagination Logic for Print
    const itemsPerFirstPage = 12;
    const itemsPerPage = 15;
    const pages: SupplierTransaction[][] = [];
    let currentIndex = 0;

    if (transactions.length > 0) {
        pages.push(transactions.slice(0, itemsPerFirstPage));
        currentIndex = itemsPerFirstPage;

        while (currentIndex < transactions.length) {
            pages.push(transactions.slice(currentIndex, currentIndex + itemsPerPage));
            currentIndex += itemsPerPage;
        }
    } else {
        pages.push([]);
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] overflow-hidden">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="absolute inset-0 md:inset-8 bg-white rounded-lg shadow-2xl flex flex-col max-w-7xl mx-auto my-auto h-[95vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-b">
                    <h2 className="text-xl font-bold text-gray-900">Print Preview</h2>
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
                                            margin: 10mm; 
                                        }
                                        body { 
                                            -webkit-print-color-adjust: exact !important; 
                                            print-color-adjust: exact !important; 
                                        }
                                        .print-page { 
                                            page-break-after: always; 
                                            page-break-inside: avoid; 
                                        }
                                        .print-page:last-child { 
                                            page-break-after: auto; 
                                        }
                                    }
                                    
                                    .print-container { font-family: 'Arimo', Arial, sans-serif; color: #333; }
                                    
                                    .print-page {
                                        width: 100%;
                                        min-height: 1100px;
                                        position: relative;
                                        background: white;
                                        padding: 40px;
                                        display: flex;
                                        flex-direction: column;
                                    }

                                    /* Header */
                                    .header-section {
                                        display: flex; justify-content: space-between; align-items: flex-start; 
                                        padding-bottom: 20px; border-bottom: 2px solid ${themeColor}; margin-bottom: 20px;
                                    }
                                    .header-branding img { height: 60px; widht: auto; object-fit: contain; }
                                    .header-right { text-align: right; }
                                    .doc-title { font-size: 24px; font-weight: 900; color: ${themeColor}; text-transform: uppercase; margin-bottom: 5px; }
                                    
                                    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 30px; }
                                    .info-block h3 { font-size: 14px; font-weight: 700; color: ${themeColor}; text-transform: uppercase; margin-bottom: 8px; }
                                    .info-block p { font-size: 12px; margin: 3px 0; color: #555; }

                                    /* Table */
                                    .table-wrapper { flex: 1; }
                                    table { width: 100%; border-collapse: collapse; }
                                    th { 
                                        text-align: left; padding: 8px 5px; border-bottom: 2px solid #ddd; border-top: 2px solid #ddd;
                                        color: #000; font-weight: 700; font-size: 11px; text-transform: uppercase; 
                                    }
                                    td { padding: 8px 5px; border-bottom: 1px solid #eee; font-size: 11px; color: #444; vertical-align: middle; }
                                    tr:nth-child(even) { background-color: #f9f9f9; }

                                    /* Footer */
                                    .footer-section { margin-top: auto; padding-top: 20px; border-top: 1px solid #ddd; }
                                    .footer-content { display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: #888; }
                                `}
                            </style>

                            <div className="print-container">
                                {pages.map((pageItems, pageIndex) => (
                                    <div key={pageIndex} className="print-page">

                                        {/* Header */}
                                        <div className="header-section">
                                            <div className="header-branding">
                                                <img src={companyInfo.logo || "/logo.png"} alt="Logo" />
                                                <div style={{ marginTop: '10px', fontSize: '12px', fontWeight: 'bold' }}>{companyInfo.name}</div>
                                                <div style={{ fontSize: '10px', color: '#666' }}>{companyInfo.address}</div>
                                                <div style={{ fontSize: '10px', color: '#666' }}>{companyInfo.contact} | {companyInfo.email}</div>
                                            </div>
                                            <div className="header-right">
                                                <div className="doc-title">Transaction History</div>
                                                <div style={{ fontSize: '12px', color: '#666' }}>Date: {new Date().toLocaleDateString()}</div>
                                            </div>
                                        </div>

                                        {/* Supplier Info */}
                                        <div className="info-grid">
                                            <div className="info-block">
                                                <h3>Supplier Details</h3>
                                                <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '5px' }}>{supplier.name}</div>
                                                <p><strong>Company:</strong> {supplier.company_name || 'N/A'}</p>
                                                <p><strong>Phone:</strong> {supplier.phone || 'N/A'}</p>
                                                <p><strong>Email:</strong> {supplier.email || 'N/A'}</p>
                                                <p><strong>Address:</strong> {supplier.address || 'N/A'}</p>
                                            </div>
                                        </div>

                                        {/* Table */}
                                        <div className="table-wrapper">
                                            <table>
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: '12%' }}>Date</th>
                                                        <th style={{ width: '28%' }}>Remarks</th>
                                                        <th style={{ width: '8%', textAlign: 'center' }}>Qty</th>
                                                        <th style={{ width: '13%', textAlign: 'right' }}>Debit</th>
                                                        <th style={{ width: '13%', textAlign: 'right' }}>Credit</th>
                                                        <th style={{ width: '13%', textAlign: 'right' }}>Outstanding</th>
                                                        <th style={{ width: '13%' }}>Action By</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {pageItems.map((item, idx) => (
                                                        <tr key={idx}>
                                                            <td>
                                                                <div>{formatDate(item.date)}</div>
                                                            </td>
                                                            <td style={{ fontSize: '10px' }}>{item.remarks}</td>
                                                            <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{item.stock.imported_quantity}</td>
                                                            <td style={{ textAlign: 'right', color: item.dr > 0 ? '#dc2626' : '#999', fontWeight: item.dr > 0 ? 'bold' : 'normal' }}>
                                                                {item.dr > 0 ? formatCurrency(item.dr) : '-'}
                                                            </td>
                                                            <td style={{ textAlign: 'right', color: item.cr > 0 ? '#16a34a' : '#999', fontWeight: item.cr > 0 ? 'bold' : 'normal' }}>
                                                                {item.cr > 0 ? formatCurrency(item.cr) : '-'}
                                                            </td>
                                                            <td style={{ textAlign: 'right', color: '#ea580c', fontWeight: 'bold' }}>
                                                                {formatCurrency(item.outstanding)}
                                                            </td>
                                                            <td>{item.action_by.name}</td>
                                                        </tr>
                                                    ))}
                                                    {pageItems.length === 0 && (
                                                        <tr>
                                                            <td colSpan={7} style={{ textAlign: 'center', padding: '20px' }}>No transactions found</td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                        {/* Footer */}
                                        <div className="footer-section">
                                            <div className="footer-content">
                                                <div>Printed from {companyInfo.name} Portal</div>
                                                <div>Page {pageIndex + 1} of {pages.length}</div>
                                            </div>
                                        </div>

                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupplierTransactionsPrintView;
