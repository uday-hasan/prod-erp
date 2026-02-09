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

interface SalaryUpdateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salary: SalaryType | null;
  onSuccess?: (updatedSalary: SalaryType) => void;
}

const SalaryUpdateForm = ({
  open,
  onOpenChange,
  salary,
  onSuccess,
}: SalaryUpdateFormProps) => {
  const { token } = useSelector((state: RootState) => state.user);
  const [basicSalary, setBasicSalary] = useState<string>("");
  const [bonus, setBonus] = useState<string>("");
  const [salesCommission, setSalesCommission] = useState<string>("");
  const [incentive, setIncentive] = useState<string>("");
  const [deductAmount, setDeductAmount] = useState<string>("");
  const [dueSalary, setDueSalary] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (open && salary) {
      setBasicSalary(salary.basic_salary || "0");
      setBonus(salary.bonus || "0");
      setSalesCommission(salary.sales_commission || "0");
      setIncentive(salary.incentive || "0");
      setDeductAmount(salary.deduct_amount || "0");
      setDueSalary(salary.due_salary || "0");
      setNote("");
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

    setLoading(true);

    try {
      const response = await fetch(`${SALARY_API}/${salary.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          basic_salary: parseFloat(basicSalary) || 0,
          bonus: parseFloat(bonus) || 0,
          sales_commission: parseFloat(salesCommission) || 0,
          incentive: parseFloat(incentive) || 0,
          deduct_amount: parseFloat(deductAmount) || 0,
          due_salary: parseFloat(dueSalary) || 0,
          note: note || "",
        }),
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Salary updated successfully",
        });

        onOpenChange(false);
        if (onSuccess && result.data) {
          onSuccess(result.data);
        }
      } else {
        setError(result.message || "Failed to update salary");
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.message || "Failed to update salary",
        });
        onOpenChange(false);
      }
    } catch (err: any) {
      console.error("Error updating salary:", err);
      setError(err?.message || "An error occurred. Please try again.");
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err?.message || "An error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Update Salary
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="basicSalary"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Basic Salary
              </label>
              <Input
                id="basicSalary"
                type="number"
                step="0.01"
                min="0"
                value={basicSalary}
                onChange={(e) => setBasicSalary(e.target.value)}
                placeholder="Enter basic salary"
                className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="bonus"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Bonus
              </label>
              <Input
                id="bonus"
                type="number"
                step="0.01"
                min="0"
                value={bonus}
                onChange={(e) => setBonus(e.target.value)}
                placeholder="Enter bonus"
                className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="salesCommission"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Sales Commission
              </label>
              <Input
                id="salesCommission"
                type="number"
                step="0.01"
                min="0"
                value={salesCommission}
                onChange={(e) => setSalesCommission(e.target.value)}
                placeholder="Enter sales commission"
                className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="incentive"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Incentive
              </label>
              <Input
                id="incentive"
                type="number"
                step="0.01"
                min="0"
                value={incentive}
                onChange={(e) => setIncentive(e.target.value)}
                placeholder="Enter incentive"
                className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>



            <div>
              <label
                htmlFor="deductAmount"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Deduct Amount
              </label>
              <Input
                id="deductAmount"
                type="number"
                step="0.01"
                min="0"
                value={deductAmount}
                onChange={(e) => setDeductAmount(e.target.value)}
                placeholder="Enter deduct amount"
                className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>



            <div>
              <label
                htmlFor="dueSalary"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Due Salary
              </label>
              <Input
                id="dueSalary"
                type="number"
                step="0.01"
                min="0"
                value={dueSalary}
                onChange={(e) => setDueSalary(e.target.value)}
                placeholder="Enter due salary"
                className="h-11 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>


          </div>

          <div>
            <label
              htmlFor="note"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Note
            </label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter note (e.g., Updated due to increment)"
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
                  Updating...
                </>
              ) : (
                "Update Salary"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SalaryUpdateForm;
