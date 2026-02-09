"use client";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SALARY_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { Loader2 } from "lucide-react";
import Swal from "sweetalert2";
import { SalaryType } from "@/hooks/human-resource/useGetSalaries";
import { formatCurrency } from "@/lib/fotmatCurrency";

interface CompleteDueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salary: SalaryType | null;
  onSuccess?: (updatedSalary: SalaryType) => void;
  refetch: () => void;
}

const CompleteDueModal = ({
  open,
  onOpenChange,
  salary,
  onSuccess,
  refetch,
}: CompleteDueModalProps) => {
  const { token } = useSelector((state: RootState) => state.user);
  const [amount, setAmount] = useState<string>("");
  const [remarks, setRemarks] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (open && salary) {
      setAmount(salary.due_salary || "0");
      setRemarks("");
      setError("");
    }
  }, [open, salary]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!salary?.id) {
      setError("Salary ID is required");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError("Amount must be greater than 0");
      return;
    }

    const amountValue = parseFloat(amount);
    const dueAmount = parseFloat(salary.due_salary || "0");

    if (amountValue > dueAmount) {
      setError(
        `Amount cannot exceed due salary of ${formatCurrency(
          dueAmount.toString()
        )}`
      );
      return;
    }

    setLoading(true);

    try {
      // TODO: Replace this endpoint with the actual API endpoint
      const response = await fetch(`${SALARY_API}/${salary.id}/due-pay`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: amountValue,
          remarks: remarks || "",
        }),
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Due payment completed successfully",
        });

        onOpenChange(false);
        if (onSuccess && result.data) {
          onSuccess(result.data);
        }
      } else {
        // setError(result.message || "Failed to complete due payment");
        refetch();
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.message || "Failed to complete due payment",
        });
      }
    } catch (err: any) {
      console.error("Error completing due payment:", err);
      setError(err?.message || "An error occurred. Please try again.");
      // Swal.fire({
      //     icon: "error",
      //     title: "Error",
      //     text: err?.message || "An error occurred. Please try again.",
      // });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Complete Due Payment
          </DialogTitle>
          {salary && (
            <div className="text-sm text-gray-600 space-y-1 mt-2">
              <p>
                <span className="font-semibold">Employee:</span>{" "}
                {salary.employee?.name || "N/A"}
              </p>
              <p>
                <span className="font-semibold">Due Amount:</span>{" "}
                <span className="text-orange-600 font-bold">
                  {formatCurrency(salary.due_salary || "0")}
                </span>
              </p>
            </div>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="amount"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Payment Amount <span className="text-orange-500">*</span>
            </label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              max={parseFloat(salary?.due_salary || "0")}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter payment amount"
              required
              className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Maximum: {formatCurrency(salary?.due_salary || "0")}
            </p>
          </div>

          <div>
            <label
              htmlFor="remarks"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Remarks
            </label>
            <Textarea
              id="remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter remarks (optional)"
              rows={3}
              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Complete Payment"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CompleteDueModal;
