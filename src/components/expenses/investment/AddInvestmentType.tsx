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
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { INVESTMENT_TYPES_API } from "@/api/api";
import type { InvestmentType } from "@/hooks/investment/useGetInvestmentType";
import Swal from "sweetalert2";

interface AddInvestmentTypeProps {
  /** If provided, the form will work in "edit" mode and update this instance */
  instance?: InvestmentType;
  /** Called after a successful create */
  onCreated?: (created: InvestmentType) => void;
  /** Called after a successful update */
  onUpdated?: (updated: InvestmentType) => void;
}

const AddInvestmentType: React.FC<AddInvestmentTypeProps> = ({
  instance,
  onCreated,
  onUpdated,
}) => {
  const { token } = useSelector((state: RootState) => state.user);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!instance;

  // Prefill when editing
  useEffect(() => {
    if (instance) {
      setName(instance.name ?? "");
      setStatus(instance.status ?? "active");
    } else {
      setName("");
      setStatus("active");
    }
  }, [instance]);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) {
      // reset state when closing
      setError(null);
      if (!isEdit) {
        setName("");
        setStatus("active");
      }
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const url = isEdit
        ? `${INVESTMENT_TYPES_API}/${instance?.id}`
        : INVESTMENT_TYPES_API;

      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          status,
        }),
      });

      const json = await res.json();

      if (!json.success) {
        setError(json.message || "Failed to create investment type.");
        return;
      }

      const entity: InvestmentType = json.data;

      if (isEdit) {
        onUpdated?.(entity);
      } else {
        onCreated?.(entity);
      }

      Swal.fire(
        "Success",
        json.message ||
          (isEdit
            ? "Investment type updated successfully."
            : "Investment type created successfully."),
        "success"
      );

      if (!isEdit) {
        // reset form for create after success
        setName("");
        setStatus("active");
      }
      setOpen(false);
    } catch (err) {
      console.error(
        isEdit ? "Error updating investment type:" : "Error creating investment type:",
        err
      );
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
              Add Investment Type
            </>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-orange-900">
            {isEdit ? "Update Investment Type" : "Add Investment Type"}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            {isEdit
              ? "Update the investment type details below."
              : "Create a new investment type by filling in the details below."}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <CustomInput
            label="Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter investment type name"
          />

          <div className="w-full">
            <label className="block text-sm font-medium text-orange-900 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
              className="w-full rounded-lg border-2 px-3 py-2 text-sm font-medium bg-orange-50/25 text-orange-900 border-orange-300 hover:border-orange-400 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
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
            disabled={loading || !name.trim()}
          >
            <Save className="h-4 w-4" />
            {loading ? "Saving..." : isEdit ? "Update" : "Save"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddInvestmentType;


