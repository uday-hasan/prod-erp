"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus, Save, X, Pencil } from "lucide-react";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { INVESTMENTS_API } from "@/api/api";
import type { Investment } from "@/hooks/investment/useGetInvestments";
import { useGetInvestmentType } from "@/hooks/investment/useGetInvestmentType";
import Swal from "sweetalert2";

interface AddInvestmentProps {
  /** If provided, works in edit mode */
  instance?: Investment;
  /** Called after a successful create */
  onCreated?: (created: Investment) => void;
  /** Called after a successful update */
  onUpdated?: (updated: Investment) => void;
}

const AddInvestment: React.FC<AddInvestmentProps> = ({
  instance,
  onCreated,
  onUpdated,
}) => {
  const { token } = useSelector((state: RootState) => state.user);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Use "-1" as the "no selection" sentinel to satisfy SelectItem requirement
  const [investmentTypeId, setInvestmentTypeId] = useState<string>("-1");
  const [amount, setAmount] = useState<string>("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [remarks, setRemarks] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!instance;

  // Investment types list (use for investment_type_id select)
  const {
    data: investmentTypes,
    loading: investmentTypeLoading,
  } = useGetInvestmentType({ hasPermission: true });

  useEffect(() => {
    if (instance) {
      setInvestmentTypeId(
        instance.investment_type_id ? String(instance.investment_type_id) : "-1"
      );
      setAmount(String(instance.amount ?? ""));
      setStatus(instance.status ?? "active");
      setRemarks(instance.remarks ?? "");
    } else {
      setInvestmentTypeId("-1");
      setAmount("");
      setStatus("active");
      setRemarks("");
    }
  }, [instance]);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value && !isEdit) {
      // reset create form when closing
      setError(null);
      setInvestmentTypeId("-1");
      setAmount("");
      setStatus("active");
      setRemarks("");
    }
  };

  const handleSubmit = async () => {
    if (!investmentTypeId || investmentTypeId === "-1") {
      setError("Investment type / category is required.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError("Amount must be greater than 0.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const url = isEdit ? `${INVESTMENTS_API}/${instance?.id}` : INVESTMENTS_API;

      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          investment_type_id: Number(investmentTypeId),
          amount: Number(amount),
          status,
          remarks,
        }),
      });

      const json = await res.json();

      if (!json.success) {
        setError(json.message || "Failed to save investment.");
        return;
      }

      const entity: Investment = json.data;

      if (isEdit) {
        onUpdated?.(entity);
      } else {
        onCreated?.(entity);
      }

      Swal.fire(
        "Success",
        json.message ||
        (isEdit
          ? "Investment updated successfully."
          : "Investment created successfully."),
        "success"
      );

      if (!isEdit) {
        setInvestmentTypeId("-1");
        setAmount("");
        setStatus("active");
        setRemarks("");
      }
      setOpen(false);
    } catch (err) {
      console.error(isEdit ? "Error updating investment:" : "Error creating investment:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="primary"
          className="flex items-center gap-2"
          onClick={() => setOpen(true)}
        >
          {isEdit ? (
            <Pencil className="h-4 w-4" />
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add Investment
            </>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-orange-900">
            {isEdit ? "Update Investment" : "Add Investment"}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            {isEdit
              ? "Update the investment details below."
              : "Create a new investment by filling in the details below."}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <CustomSelect
            label="Investment Type"
            required
            options={[
              { label: "Select investment type", value: "-1" },
              ...(investmentTypes || []).map((it) => ({
                label: it.name,
                value: String(it.id),
              })),
            ]}
            value={investmentTypeId}
            onChange={(value) => setInvestmentTypeId(value)}
            placeholder="Select investment type"
            loading={investmentTypeLoading}
          />

          <CustomInput
            label="Amount"
            required
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
          />

          {/* <div className="w-full">
            <label className="block text-sm font-medium text-orange-900 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "active" | "inactive")
              }
              className="w-full rounded-lg border-2 px-3 py-2 text-sm font-medium bg-orange-50/25 text-orange-900 border-orange-300 hover:border-orange-400 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div> */}

          <div className="w-full">
            <label className="block text-sm font-medium text-orange-900 mb-2">
              Remarks
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter remarks"
              rows={3}
              className="w-full px-4 py-2 bg-orange-50/25 border-2 rounded-lg text-orange-900 placeholder-orange-800 transition-all duration-200 focus:outline-none focus:border-orange-500 border-orange-300 hover:border-orange-400 hover:ring-4 hover:ring-orange-200/50"
            />
          </div>

          {error && (
            <div className="mt-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <DialogClose asChild>
            <Button
              variant="outline"
              className="flex items-center gap-1"
              disabled={loading}
            >
              <X className="h-4 w-4" />
              Cancel
            </Button>
          </DialogClose>
          <Button
            variant="primary"
            className="flex items-center gap-1"
            onClick={handleSubmit}
            disabled={loading}
          >
            <Save className="h-4 w-4" />
            {loading ? "Saving..." : isEdit ? "Update" : "Save"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddInvestment;


