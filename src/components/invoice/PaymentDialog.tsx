"use client";
import React from "react";

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
  dueAmount: number;
  invoiceId: string;
}

const PaymentDialog: React.FC<PaymentDialogProps> = ({
  open,
  onClose,
  onConfirm,
  dueAmount,
  invoiceId,
}) => {
  const [amount, setAmount] = React.useState<number>(dueAmount);

  React.useEffect(() => {
    if (open) setAmount(dueAmount);
  }, [open, dueAmount]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-5 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900">Make Payment</h3>
        <p className="mt-1 text-sm text-gray-500">Invoice: {invoiceId}</p>
        <div className="mt-4">
          <label className="block text-sm text-gray-600 mb-1">
            Amount (Due: {dueAmount.toFixed(2)})
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value || "0"))}
            min={0}
            max={dueAmount}
            step={0.01}
            className="w-full rounded-md border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
          />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(Math.min(Math.max(amount, 0), dueAmount))}
            className="rounded-md bg-orange-600 px-3 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            Confirm Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentDialog;
