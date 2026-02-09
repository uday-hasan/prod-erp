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
import Swal from "sweetalert2";

interface ApproveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salaryId: number | null;
  employeeName?: string;
  onSuccess?: (updatedSalary: any) => void;
  refetch: () => void;
}

const ApproveModal = ({
  open,
  onOpenChange,
  salaryId,
  employeeName,
  onSuccess,
  refetch,
}: ApproveModalProps) => {
  const { token } = useSelector((state: RootState) => state.user);
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    if (!salaryId) return;

    setLoading(true);

    try {
      const response = await fetch(`${SALARY_API}/${salaryId}/approve`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        toast.success(result.message || "Salary approved successfully", {
          duration: 3000,
          position: "top-center",
        });

        onOpenChange(false);
        if (onSuccess && result.data) {
          onSuccess(result.data);
        }
      } else {
        refetch();
        Swal.fire({
          title: "error",
          text: result.message || "Failed to approve salary",
          icon: "error",
        });
      }
    } catch (err: any) {
      console.error("Error approving salary:", err);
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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Approve Salary
          </DialogTitle>
          <DialogDescription className="text-gray-600 mt-2">
            Are you sure you want to approve this salary?
            {employeeName && (
              <span className="block mt-1 font-semibold text-gray-900">
                Employee: {employeeName}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleApprove}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2  h-4 w-4 animate-spin" />
                Approving...
              </>
            ) : (
              "Confirm Approve"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ApproveModal;
