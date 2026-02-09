import React from "react";
import { AlertTriangle, X } from "lucide-react";

export interface StockIssue {
  productName: string;
  requested: number;
  allocated: number;
  status: "out_of_stock" | "partial";
}

interface StockWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  issues: StockIssue[];
}

const StockWarningModal: React.FC<StockWarningModalProps> = ({
  isOpen,
  onClose,
  issues,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-orange-50 px-6 py-4 border-b border-orange-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 p-2 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Stock Availability Report
              </h3>
              <p className="text-sm text-gray-600">
                Some items from the draft could not be fully added.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-0 max-h-[60vh] overflow-y-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3 text-center">Requested</th>
                <th className="px-6 py-3 text-center">Added</th>
                <th className="px-6 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {issues.map((issue, idx) => (
                <tr key={idx} className="hover:bg-gray-50/50">
                  <td className="px-6 py-3 font-medium text-gray-800">
                    {issue.productName}
                  </td>
                  <td className="px-6 py-3 text-center text-gray-600">
                    {issue.requested}
                  </td>
                  <td className="px-6 py-3 text-center font-bold text-gray-900">
                    {issue.allocated}
                  </td>
                  <td className="px-6 py-3 text-center">
                    {issue.status === "out_of_stock" ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Out of Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Insufficient
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 font-medium transition-colors text-sm"
          >
            Acknowledge & Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default StockWarningModal;