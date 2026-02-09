"use client";
import { ORDER_API } from "@/api/api";
import { OrderInterface } from "@/hooks/orders/useOrders";
import useCheckPermission from "@/hooks/useCheckPermission";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { RootState } from "@/redux/rootReducer";
import { Dispatch, SetStateAction, useState } from "react";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { Button } from "../ui/button";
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
import { Plus } from "lucide-react";
export default function InvoiceOrderAmountCell({
  order,
  setData,
  refetch,
}: {
  order: OrderInterface;
  setData: Dispatch<SetStateAction<OrderInterface[] | null>>;
  refetch: () => void;
}) {
  const { checkAccess } = useCheckPermission();
  const [open, setOpen] = useState(false);
  const [dueInput, setDueInput] = useState(order.due_amount);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useSelector((state: RootState) => state.user);
  const onSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch(ORDER_API + `/${order.id}/installment`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paid_amount: Number(dueInput),
        }),
      });

      const result = await response.json();
      if (result.success) {
        setData((prev) =>
          (prev || []).map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  due_amount: result.data.due_amount,
                  payment_status: result.data.payment_status,
                }
              : o
          )
        );
        Swal.fire({
          title: "Success",
          text: "Payment added successfully",
          icon: "success",
        });
      } else {
        refetch();
        Swal.fire({
          title: "error",
          text: result.message || "Payment addition failed",
          icon: "error",
        });
        // setError(result.message);
      }
      setOpen(false);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-6 py-4 whitespace-nowrap text-right flex flex-col items-end gap-1">
      {/* Total */}
      <span className="text-sm font-semibold text-gray-900 flex items-center">
        {formatCurrency(order.grand_total)}

        {/* Icon Button */}
        {!["canceled", "returned"].includes(order.status) &&
          order.due_amount !== 0 &&
          checkAccess("order.update") &&
          !["canceled", "returned"].includes(order.status) && (
            <Button
              variant="primary"
              size="icon"
              className="h-5 w-5 text-white hover:bg-orange-50 ml-1 cursor-pointer"
              onClick={() => setOpen(true)}
            >
              <Plus />
            </Button>
          )}
      </span>

      {/* Due Section */}
      {order.due_amount !== 0 && (
        <div className="flex flex-col items-end gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
            Due: {formatCurrency(order.due_amount)}
          </span>
        </div>
      )}

      {/* Alert Dialog */}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="border-orange-300">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-orange-700">
              Add Due Payment
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Enter the amount you want to pay for this due.
            </p>
            <Input
              type="number"
              value={dueInput}
              onChange={(e) => setDueInput(Number(e.target.value))}
              placeholder="Enter due amount"
              className="border-orange-300 focus-visible:ring-orange-500"
            />
          </div>
          {error && (
            <p className="text-red-500">{error || "Something went wrong"}</p>
          )}
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              disabled={loading || dueInput <= 0}
              className="bg-orange-600 hover:bg-orange-700 text-white"
              onClick={() => {
                onSubmit();
              }}
            >
              {loading ? "Submitting ..." : "Submit"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
