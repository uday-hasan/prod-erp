import { Dispatch, SetStateAction } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
const InvoiceReturn = ({
  open,
  setOpen,
  onReturn,
  loading,
  remarks,
  setRemarks,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  onReturn: () => void;
  loading: boolean;
  remarks: string;
  setRemarks: Dispatch<SetStateAction<string>>;
}) => {
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="bg-white border border-orange-200 text-orange-900 shadow-xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold text-orange-700">
            Are you sure to return the order?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-orange-600">
            <Input
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Remarks"
              className="mt-3 border-orange-300 focus:ring-orange-400 focus:border-orange-400"
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-white text-orange-700 border border-orange-300 hover:bg-orange-100">
            Cancel
          </AlertDialogCancel>
          <Button
            disabled={loading || remarks.length < 1}
            onClick={onReturn}
            className="bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Returning..." : "Return"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default InvoiceReturn;
