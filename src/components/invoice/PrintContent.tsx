// import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
// import { ICustomer } from "@/hooks/useCustomers";
// import { Receipt } from "lucide-react";
// import { Dispatch, SetStateAction, useEffect, useState } from "react";

// const PrintContent: React.FC<{
//   items: InvoiceItem[];
//   totals: any;
//   printContentRef: React.RefObject<HTMLDivElement | null>;
//   selectedCustomer: ICustomer | null;
//   setSelectedCustomer: Dispatch<SetStateAction<ICustomer | null>>;
// }> = ({
//   items,
//   totals,
//   printContentRef,
//   selectedCustomer,
//   setSelectedCustomer,
// }) => {
//   const [pageCount, setPageCount] = useState(1);
//   const currentDate = new Date().toLocaleDateString();
//   const invoiceNumber = `INV-${Date.now()}`;
//   const pageHeightPx = 1053;
//   const getEstimatedPageCount = () => {
//     if (!printContentRef.current) return 0;

//     // Standard A4 at 96dpi ~ 1122px

//     const contentHeight = printContentRef.current.scrollHeight;

//     return Math.ceil(contentHeight / pageHeightPx);
//   };

//   useEffect(() => {
//     if (printContentRef.current) {
//       const contentHeight = printContentRef.current.offsetHeight;
//       setPageCount(Math.max(1, Math.round(contentHeight / pageHeightPx)));
//     }
//   }, [items, totals]);
//   const totalPrintHeight = pageCount * 100;
//   return (
//     <div
//       // className=" p-8 print:p-0 max-w-7xl mx-auto"
//       className={`bg-white p-8 print:p-0 max-w-7xl mx-auto flex flex-col justify-between `}
//       style={{
//         // minHeight: `${totalPrintHeight}vh`,
//         display: "flex",
//         flexDirection: "column",
//         justifyContent: "space-between",
//       }}
//       ref={printContentRef}
//     >
//       <div className="">
//         {/* Header */}
//         <div className="flex justify-between items-start mb-8 print:mb-4">
//           <div>
//             <div className="flex items gap-3 mb-4">
//               <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center print:hidden">
//                 <Receipt className="h-6 w-6 text-white" />
//               </div>
//               <div>
//                 <h1 className="text-2xl font-bold text-gray-900">
//                   Your Company
//                 </h1>
//                 <p className="text-sm text-gray-600">Professional Invoice</p>
//               </div>
//             </div>
//           </div>
//           <div className="text-right">
//             <div className="mb-4">
//               <span
//                 className={`px-4 py-1 text-base font-bold tracking-wide rounded-md shadow-sm ${
//                   Number(totals.due) === 0
//                     ? "bg-orange-500 text-white"
//                     : "bg-red-500 text-white"
//                 }`}
//               >
//                 {Number(totals.due) === 0 ? "PAID" : "DUE"}
//               </span>
//             </div>

//             <div className="text-sm text-gray-600 space-y-1">
//               <p>
//                 <strong>Invoice #:</strong> {invoiceNumber}
//               </p>
//               <p>
//                 <strong>Date:</strong> {currentDate}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Bill From / Bill To */}
//         <div className="grid grid-cols-2 gap-8 mb-8">
//           <div>
//             <h3 className="text-lg font-bold text-orange-600 mb-3">
//               Bill From
//             </h3>
//             <div className="text-sm text-gray-700 space-y-1">
//               <p className="font-semibold">Your Company Name</p>
//               <p>123 Business Street</p>
//               <p>City, State 12345</p>
//               <p>Phone: +1234567890</p>
//               <p>Email: info@company.com</p>
//             </div>
//           </div>
//           <div className="text-sm text-gray-800 rounded-md p-4 w-full max-w-md">
//             <h3 className="text-base font-bold text-orange-600 mb-2">
//               Bill To:
//             </h3>
//             <div className="space-y-1 leading-relaxed">
//               <p>
//                 <span className="font-semibold">Name:</span>{" "}
//                 {selectedCustomer?.name || "Customer Name"}
//               </p>
//               <p>
//                 <span className="font-semibold">Address:</span>{" "}
//                 {selectedCustomer?.address || "Customer Address"}
//               </p>
//               <p>
//                 <span className="font-semibold">City/State:</span>{" "}
//                 {selectedCustomer?.city || "City"},{" "}
//                 {selectedCustomer?.state || "State"}{" "}
//                 {selectedCustomer?.postal_code || "12345"}
//               </p>
//               <p>
//                 <span className="font-semibold">Phone:</span>{" "}
//                 {selectedCustomer?.phone || "Customer Phone"}
//               </p>
//               <p>
//                 <span className="font-semibold">Email:</span>{" "}
//                 {selectedCustomer?.email || "customer@email.com"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Items Table */}
//         <div className="mb-8">
//           <div className="bg-orange-50 border-2 border-orange-200 rounded-lg overflow-hidden">
//             <table className="w-full">
//               <thead className="bg-orange-100">
//                 <tr>
//                   <th className="text-left p-3 font-bold text-orange-800 border-b border-orange-200">
//                     SL
//                   </th>
//                   <th className="text-left p-3 font-bold text-orange-800 border-b border-orange-200">
//                     ITEM
//                   </th>
//                   <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
//                     QTY
//                   </th>
//                   <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
//                     UNIT PRICE
//                   </th>
//                   <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
//                     DISCOUNT
//                   </th>
//                   <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
//                     VAT (%)
//                   </th>
//                   <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
//                     TOTAL
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white">
//                 {items.map((item, index) => (
//                   <tr key={item.id} className={`border-b border-orange-100`}>
//                     <td className="p-3 text-center text-gray-700">
//                       {index + 1}
//                     </td>
//                     <td className="p-3 text-gray-800">
//                       <div className="font-semibold">{item.name}</div>
//                       {item.sku && (
//                         <div className="text-xs text-gray-500 print:hidden">
//                           SKU: {item.sku}
//                         </div>
//                       )}
//                     </td>
//                     <td className="p-3 text-center text-gray-700">
//                       {item.quantity} Pcs
//                     </td>
//                     <td className="p-3 text-center text-gray-700">
//                       {Number(item.selling_price).toFixed(2)} Tk
//                     </td>
//                     <td className="p-3 text-center text-gray-700">
//                       {item.itemDiscount.toFixed(2)} Tk
//                     </td>
//                     <td className="p-3 text-center text-gray-700">
//                       {item.taxAmount.toFixed(2)}Tk (
//                       {item.tax_type === "inclusive" ? "Inc" : "Exc"})
//                     </td>

//                     <td className="p-3 text-center font-bold text-gray-800">
//                       {item.total.toFixed(2)} Tk
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//           {/* Summary Section */}
//           <div className="grid grid-cols-2 gap-8 mt-2">
//             <div>
//               <div className="text-sm text-gray-700 space-y-1">
//                 <p>
//                   <strong>Total Products:</strong> {items.length}
//                 </p>
//                 <p>
//                   <strong>Total Qty:</strong>{" "}
//                   {items.reduce((sum, item) => sum + item.quantity, 0)} Pcs
//                 </p>
//               </div>
//             </div>

//             <div className="space-y-3">
//               <div className="flex justify-between py-2 border-b border-gray-200">
//                 <span className="text-gray-700">Sub total:</span>
//                 <span className="font-bold text-gray-800">
//                   {totals.subtotal} Tk
//                 </span>
//               </div>
//               <div className="flex justify-between py-2 border-b border-gray-200">
//                 <span className="text-gray-700">Due:</span>
//                 <span
//                   className={`font-bold ${
//                     parseFloat(totals.due) > 0
//                       ? "text-red-600"
//                       : "text-green-600"
//                   }`}
//                 >
//                   {totals.due} Tk
//                 </span>
//               </div>
//               <div className="bg-orange-50 p-4 rounded-lg border-2 border-orange-200">
//                 <div className="flex justify-between items-center text-xl font-bold">
//                   <span className="text-orange-800">Total Amount:</span>
//                   <span className="text-orange-600">{totals.total} Tk</span>
//                 </div>
//                 <div className="flex justify-between items-center text-lg font-semibold mt-2">
//                   <span className="text-orange-700">Paid:</span>
//                   <span className="text-green-600">{totals.paid} Tk</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Footer */}
//       <div className="mt-4 print:mt-auto avoid-break">
//         <div className="border-t-2 border-orange-200 pt-6">
//           <div className="grid grid-cols-3 gap-8 text-center">
//             <div>
//               <p className="text-sm text-gray-600 mb-8">N.B.:</p>
//               <div className="border-t border-gray-300 pt-2">
//                 <p className="text-sm font-semibold text-gray-700">
//                   Thank you for your business!
//                 </p>
//               </div>
//             </div>
//             <div>
//               <p className="text-sm text-gray-600 mb-8">Authorized Signature</p>
//               <div className="border-t border-gray-300 pt-2">
//                 <p className="text-xs text-gray-500">
//                   ________________________
//                 </p>
//               </div>
//             </div>
//             <div>
//               <p className="text-sm text-gray-600 mb-8">Receiver Signature</p>
//               <div className="border-t border-gray-300 pt-2">
//                 <p className="text-xs text-gray-500">
//                   ________________________
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Company Footer */}
//         <div className="mt-8 text-center border-t border-gray-200 pt-4">
//           <p className="text-sm text-gray-600">
//             Created by{" "}
//             <span className="font-semibold text-orange-600">YOUR COMPANY</span>
//           </p>
//           <p className="text-xs text-gray-500 mt-1">
//             This is a computer generated invoice and does not require physical
//             signature.
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };
// export default PrintContent;
import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
import { ICustomer } from "@/hooks/useCustomers";
import { Receipt } from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useState } from "react";

const PrintContent: React.FC<{
  items: InvoiceItem[];
  totals: any;
  printContentRef: React.RefObject<HTMLDivElement | null>;
  selectedCustomer: ICustomer | null;
  setSelectedCustomer: Dispatch<SetStateAction<ICustomer | null>>;
}> = ({
  items,
  totals,
  printContentRef,
  selectedCustomer,
  setSelectedCustomer,
}) => {
  const [pageCount, setPageCount] = useState(1);
  const currentDate = new Date().toLocaleDateString();
  const invoiceNumber = `INV-${Date.now()}`;
  const pageHeightPx = 1053;

  const getEstimatedPageCount = () => {
    if (!printContentRef.current) return 0;
    const contentHeight = printContentRef.current.scrollHeight;
    return Math.ceil(contentHeight / pageHeightPx);
  };

  useEffect(() => {
    if (printContentRef.current) {
      const contentHeight = printContentRef.current.scrollHeight;
      setPageCount(Math.max(1, Math.ceil(contentHeight / pageHeightPx)));
    }
  }, [items, totals]);

  const totalPrintHeight = pageCount * 100;
  useEffect(() => {
    const wrapper = document.querySelector<HTMLElement>(".main-wrapper");
    if (wrapper) {
      wrapper.style.setProperty("--wrapper-height", `${100 * pageCount}vh`);
    }
  }, [pageCount]);

  return (
    <>
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 20mm;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          body {
            margin: 0;
            padding: 0;
          }

          .main-wrapper {
            position: relative;
            min-height: var(--wrapper-height, 100vh);
            display: flex;
            flex-direction: column;
          }

          .content-area {
            flex: 1;
          }

          .footer-section {
            margin-top: auto;
            break-inside: avoid;
            page-break-inside: avoid;
          }

          /* Keep table styling in print */
          .bg-orange-50 {
            background-color: #fff7ed !important;
          }

          .bg-orange-100 {
            background-color: #ffedd5 !important;
          }

          .bg-white {
            background-color: #ffffff !important;
          }

          .border-orange-200 {
            border-color: #fed7aa !important;
          }

          .border-orange-100 {
            border-color: #ffedd5 !important;
          }

          .text-orange-800 {
            color: #9a3412 !important;
          }

          .text-orange-600 {
            color: #ea580c !important;
          }

          .text-orange-700 {
            color: #c2410c !important;
          }

          .rounded-lg {
            border-radius: 0.5rem !important;
          }
        }

        @media screen {
          .main-wrapper {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
          }

          .content-area {
            flex: 1;
          }
        }

        /* Watermark styles - visible both screen and print */
        .watermark {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-45deg);
          font-size: 72px;
          font-weight: bold;
          color: rgba(249, 115, 22, 0.08);
          pointer-events: none;
          z-index: 0;
          white-space: nowrap;
          user-select: none;
        }

        .content-wrapper {
          position: relative;
          z-index: 1;
        }
      `}</style>

      <div
        className="bg-white p-8 print:p-0 max-w-7xl mx-auto main-wrapper"
        ref={printContentRef}
      >
        {/* Watermark */}
        <div className="watermark">CodexOilInternational</div>

        <div className="content-area">
          <div className="content-wrapper">
            {/* Header */}
            <div className="flex justify-between items-start mb-8 print:mb-4">
              <div>
                <div className="flex items gap-3 mb-4">
                  <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center print:hidden">
                    <Receipt className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      Your Company
                    </h1>
                    <p className="text-sm text-gray-600">
                      Professional Invoice
                    </p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="mb-4">
                  <span
                    className={`px-4 py-1 text-base font-bold tracking-wide rounded-md shadow-sm ${
                      Number(totals.due) === 0
                        ? "bg-orange-500 text-white"
                        : "bg-red-500 text-white"
                    }`}
                  >
                    {Number(totals.due) === 0 ? "PAID" : "DUE"}
                  </span>
                </div>

                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    <strong>Invoice #:</strong> {invoiceNumber}
                  </p>
                  <p>
                    <strong>Date:</strong> {currentDate}
                  </p>
                </div>
              </div>
            </div>

            {/* Bill From / Bill To */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-lg font-bold text-orange-600 mb-3">
                  Bill From
                </h3>
                <div className="text-sm text-gray-700 space-y-1">
                  <p className="font-semibold">Your Company Name</p>
                  <p>123 Business Street</p>
                  <p>City, State 12345</p>
                  <p>Phone: +1234567890</p>
                  <p>Email: info@company.com</p>
                </div>
              </div>
              <div className="text-sm text-gray-800 rounded-md p-4 w-full max-w-md">
                <h3 className="text-base font-bold text-orange-600 mb-2">
                  Bill To:
                </h3>
                <div className="space-y-1 leading-relaxed">
                  <p>
                    <span className="font-semibold">Name:</span>{" "}
                    {selectedCustomer?.name || "Customer Name"}
                  </p>
                  <p>
                    <span className="font-semibold">Address:</span>{" "}
                    {selectedCustomer?.address || "Customer Address"}
                  </p>
                  <p>
                    <span className="font-semibold">City/State:</span>{" "}
                    {selectedCustomer?.city || "City"},{" "}
                    {selectedCustomer?.state || "State"}{" "}
                    {selectedCustomer?.postal_code || "12345"}
                  </p>
                  <p>
                    <span className="font-semibold">Phone:</span>{" "}
                    {selectedCustomer?.phone || "Customer Phone"}
                  </p>
                  <p>
                    <span className="font-semibold">Email:</span>{" "}
                    {selectedCustomer?.email || "customer@email.com"}
                  </p>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-8">
              <div className="bg-orange- border-2 border-orange-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-orange-100">
                    <tr>
                      <th className="text-left p-3 font-bold text-orange-800 border-b border-orange-200">
                        SL
                      </th>
                      <th className="text-left p-3 font-bold text-orange-800 border-b border-orange-200">
                        ITEM
                      </th>
                      <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
                        QTY
                      </th>
                      <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
                        UNIT PRICE
                      </th>
                      <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
                        DISCOUNT
                      </th>
                      <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
                        VAT (%)
                      </th>
                      <th className="text-center p-3 font-bold text-orange-800 border-b border-orange-200">
                        TOTAL
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-">
                    {items.map((item, index) => (
                      <tr key={item.id} className="border-b border-orange-100">
                        <td className="p-3 text-center text-gray-700">
                          {index + 1}
                        </td>
                        <td className="p-3 text-gray-800">
                          <div className="font-semibold">{item.name}</div>
                          {item.sku && (
                            <div className="text-xs text-gray-500 print:hidden">
                              SKU: {item.sku}
                            </div>
                          )}
                        </td>
                        <td className="p-3 text-center text-gray-700">
                          {item.quantity} Pcs
                        </td>
                        <td className="p-3 text-center text-gray-700">
                          {Number(item.selling_price).toFixed(2)} Tk
                        </td>
                        <td className="p-3 text-center text-gray-700">
                          {item.itemDiscount.toFixed(2)} Tk
                        </td>
                        <td className="p-3 text-center text-gray-700">
                          {item.taxAmount.toFixed(2)}Tk (
                          {item.tax_type === "inclusive" ? "Inc" : "Exc"})
                        </td>
                        <td className="p-3 text-center font-bold text-gray-800">
                          {item.total.toFixed(2)} Tk
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary Section */}
              <div className="grid grid-cols-2 gap-8 mt-2">
                <div>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p>
                      <strong>Total Products:</strong> {items.length}
                    </p>
                    <p>
                      <strong>Total Qty:</strong>{" "}
                      {items.reduce((sum, item) => sum + item.quantity, 0)} Pcs
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="text-gray-700">Sub total:</span>
                    <span className="font-bold text-gray-800">
                      {totals.subtotal} Tk
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="text-gray-700">Due:</span>
                    <span
                      className={`font-bold ${
                        parseFloat(totals.due) > 0
                          ? "text-red-600"
                          : "text-green-600"
                      }`}
                    >
                      {totals.due} Tk
                    </span>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg border-2 border-orange-200">
                    <div className="flex justify-between items-center text-xl font-bold">
                      <span className="text-orange-800">Total Amount:</span>
                      <span className="text-orange-600">{totals.total} Tk</span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-semibold mt-2">
                      <span className="text-orange-700">Paid:</span>
                      <span className="text-green-600">{totals.paid} Tk</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Always at bottom */}
        <div className="footer-section mt-auto">
          <div className="border-t-2 border-orange-200 pt-6">
            <div className="grid grid-cols-3 gap-8 text-center">
              <div>
                <p className="text-sm text-gray-600 mb-8">N.B.:</p>
                <div className="border-t border-gray-300 pt-2">
                  <p className="text-sm font-semibold text-gray-700">
                    Thank you for your business!
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-8">
                  Authorized Signature
                </p>
                <div className="border-t border-gray-300 pt-2">
                  <p className="text-xs text-gray-500">
                    ________________________
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-8">Receiver Signature</p>
                <div className="border-t border-gray-300 pt-2">
                  <p className="text-xs text-gray-500">
                    ________________________
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Company Footer */}
          <div className="mt-8 text-center border-t border-gray-200 pt-4">
            <p className="text-sm text-gray-600">
              Created by{" "}
              <span className="font-semibold text-orange-600">
                YOUR COMPANY
              </span>
            </p>
            <p className="text-xs text-gray-500 mt-1">
              This is a computer generated invoice and does not require physical
              signature.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrintContent;
