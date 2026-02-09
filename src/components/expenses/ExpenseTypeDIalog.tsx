"use client";
import React from "react";

// ====== TYPES ======
export type ExpenseStatus = "active" | "inactive";

export interface ExpenseTypeData {
  id: string;
  name: string;
  status: ExpenseStatus;
}

interface BaseProps {
  open: boolean;
  loading: boolean;
  onClose: () => void;
}

interface AddProps extends BaseProps {
  mode: "add";
  onSave: (data: { name: string; status: ExpenseStatus }) => void;
  singleData?: never;
}

interface EditProps extends BaseProps {
  mode: "edit";
  onSave: (data: { name: string; status: ExpenseStatus }) => void;
  singleData: ExpenseTypeData;
}

interface ViewProps extends BaseProps {
  mode: "view";
  singleData: ExpenseTypeData;
  onSave?: never;
}

export type AddExpenseTypeDialogProps = AddProps | EditProps | ViewProps;

// ====== COMPONENT ======
export default function AddExpenseTypeDialog(props: AddExpenseTypeDialogProps) {
  const { mode, open, loading, onClose, onSave, singleData } = props;

  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white p-6 rounded-md w-[400px]">
        <h2 className="text-xl font-bold mb-4">
          {mode === "add"
            ? "Add Expense Type"
            : mode === "edit"
            ? "Edit Expense Type"
            : "View Expense Type"}
        </h2>

        <div className="mb-3">
          <label className="block mb-1 font-medium">Name</label>
          <input
            disabled={mode === "view" || loading}
            defaultValue={singleData?.name || ""}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-medium">Status</label>
          <select
            disabled={mode === "view" || loading}
            defaultValue={singleData?.status || "active"}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">
            Close
          </button>

          {mode !== "view" && (
            <button
              disabled={loading}
              onClick={() =>
                onSave?.({
                  name: singleData?.name || "",
                  status: singleData?.status || "active",
                })
              }
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
