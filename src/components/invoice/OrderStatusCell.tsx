"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/select";

import Swal from "sweetalert2";
import { ORDER_API } from "@/api/api";
import { OrderInterface } from "@/hooks/orders/useOrders";

export function OrderStatusCell({
  order,
  setOrder,
  setData,
  open,
  setOpen,
  onSuccess,
  refetch,
}: {
  order: OrderInterface;
  setOrder: React.Dispatch<React.SetStateAction<OrderInterface | null>>;
  setData: React.Dispatch<React.SetStateAction<OrderInterface[] | null>>;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onSuccess?: () => void | Promise<void>;
  refetch?: () => void;
}) {
  const { token } = useSelector((state: RootState) => state.user);

  const [statusInput, setStatusInput] = useState(order.status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const onSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(ORDER_API + `/${order.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: statusInput,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setData((prev) =>
          (prev || []).map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  status: result.data.status,
                  payment_status: result.data.payment_status,
                }
              : o,
          ),
        );

        setOpen(false);

        // Call onSuccess callback if provided
        if (onSuccess) {
          await onSuccess();
        }

        Swal.fire({
          title: "Success",
          text: "Order status updated successfully",
          icon: "success",
        });

        window.dispatchEvent(new Event("refresh-sidebar-counts"));
      } else {
        if (refetch) {
          refetch();
        }
        window.dispatchEvent(new Event("refresh-sidebar-counts"));

        setError(
          result.message.includes(":")
            ? result.message.split(":")[1].trim()
            : "Failed to update order status",
        );
      }
    } catch (error) {
      console.log(error);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="border-orange-300">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-orange-700">
            Update Order Status
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            Select a new status for this order.
          </p>

          <Select value={statusInput} onValueChange={setStatusInput}>
            <SelectTrigger className="border-orange-300 focus-visible:ring-orange-500">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>

            <SelectContent>
              {/* <SelectItem value="pending">Pending</SelectItem> */}
              {order.status === "pending" && (
                <SelectItem value="approved">Approved</SelectItem>
              )}
              {order.status === "delivered" && (
                <SelectItem value="returned">Returned</SelectItem>
              )}
              {["pending", "approved"].includes(order.status) && (
                <SelectItem value="canceled">Canceled</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        {error && <p className="text-red-500">{error}</p>}

        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            disabled={loading || statusInput === order.status}
            variant={"primary"}
            onClick={onSubmit}
          >
            {loading ? "Submitting..." : "Submit"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
