import { Download, X } from "lucide-react";
import React, { Dispatch, SetStateAction } from "react";
import PrintContent from "./PrintContent";
import { useReactToPrint } from "react-to-print";
import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
import { ICustomer } from "@/hooks/useCustomers";

const PrintPreview = ({
  invoiceItems,
  totals,
  printContentRef,
  setShowPrintPreview,
  selectedCustomer,
  setSelectedCustomer,
}: {
  invoiceItems: InvoiceItem[];
  totals: any;
  printContentRef: React.RefObject<HTMLDivElement | null>;
  setShowPrintPreview: (show: boolean) => void;
  selectedCustomer: ICustomer | null;
  setSelectedCustomer: Dispatch<SetStateAction<ICustomer | null>>;
}) => {
  const handleActualPrint = () => {
    reactToPrintFn();
  };

  const reactToPrintFn = useReactToPrint({
    contentRef: printContentRef,
    documentTitle: "Invoice",
    onAfterPrint: () => console.log("Print success!"),
  });
  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-7xl  w-full max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center p-4 border-b  print:hidden">
          <h3 className="text-xl font-bold text-gray-900">Invoice Preview</h3>
          <div className="flex gap-2">
            <button
              onClick={handleActualPrint}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Print
            </button>
            <button
              onClick={() => setShowPrintPreview(false)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="">
          <PrintContent
            items={invoiceItems}
            totals={totals}
            printContentRef={printContentRef}
            selectedCustomer={selectedCustomer}
            setSelectedCustomer={setSelectedCustomer}
          />
        </div>
      </div>
    </div>
  );
};

export default PrintPreview;
