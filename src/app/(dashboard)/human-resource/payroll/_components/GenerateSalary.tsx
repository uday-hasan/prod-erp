"use client";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { SALARY_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { toast } from "sonner";

interface GenerateSalaryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const MONTHS = [
  { name: "January", value: 1 },
  { name: "February", value: 2 },
  { name: "March", value: 3 },
  { name: "April", value: 4 },
  { name: "May", value: 5 },
  { name: "June", value: 6 },
  { name: "July", value: 7 },
  { name: "August", value: 8 },
  { name: "September", value: 9 },
  { name: "October", value: 10 },
  { name: "November", value: 11 },
  { name: "December", value: 12 },
];

const GenerateSalary = ({
  open,
  onOpenChange,
  onSuccess,
}: GenerateSalaryProps) => {
  const { token } = useSelector((state: RootState) => state.user);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const currentYear = new Date().getFullYear();

  const handleGenerate = async () => {
    if (!selectedMonth) {
      toast.error("Please select a month", {
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    setLoading(true);

    try {
      const monthValue = String(selectedMonth).padStart(2, "0");
      const monthPayload = `${currentYear}-${monthValue}`;

      const response = await fetch(`${SALARY_API}/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          month: monthPayload,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(result.message || "Salary generated successfully", {
          duration: 3000,
          position: "top-center",
        });

        onOpenChange(false);
        setSelectedMonth(null);
        if (onSuccess) {
          onSuccess();
        }
      } else {
        toast.error(result.message || "Failed to generate salary", {
          duration: 3000,
          position: "top-center",
        });
      }
      window.dispatchEvent(new Event("refresh-sidebar-counts"));
    } catch (err: any) {
      console.error("Error generating salary:", err);
      toast.error(err?.message || "An error occurred. Please try again.", {
        duration: 3000,
        position: "top-center",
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
            Generate Salary
          </DialogTitle>
          <DialogDescription className="text-gray-600 mt-2">
            Select a month to generate salaries for {currentYear}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="grid grid-cols-3 gap-3">
            {MONTHS.map((month) => (
              <button
                key={month.value}
                type="button"
                onClick={() => setSelectedMonth(month.value)}
                disabled={loading}
                className={`
                  px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all
                  ${
                    selectedMonth === month.value
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50"
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                {month.name}
              </button>
            ))}
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setSelectedMonth(null);
            }}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleGenerate}
            disabled={loading || !selectedMonth}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GenerateSalary;
