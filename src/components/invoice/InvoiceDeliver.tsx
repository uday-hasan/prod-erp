"use client";

import React, { Dispatch, SetStateAction } from "react";
import { Button } from "../ui/button";
import Swal from "sweetalert2";
import { ORDER_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { OrderInterface } from "@/hooks/orders/useOrders";
import { OrderData } from "@/app/(dashboard)/invoice/list/[id]/page";

/**
 * Bind ORDER TYPE -> STATE TYPE
 */
type StateFor<T> = T extends OrderInterface
  ? OrderInterface[] | null
  : T extends OrderData
  ? OrderData | null
  : never;

interface Props<T extends OrderInterface | OrderData> {
  order: T;
  setData: Dispatch<SetStateAction<StateFor<T>>>;
  onSuccess?: () => void | Promise<void>;
}

const InvoiceDeliver = <T extends OrderInterface | OrderData>({
  order,
  setData,
  onSuccess,
}: Props<T>) => {
  const { token } = useSelector((state: RootState) => state.user);

  const handleDeliver = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You want to make it delivered",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      confirmButtonText: "Yes!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(`${ORDER_API}/${order.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "delivered" }),
      });

      const json = await response.json();

      if (!json.success) {
        Swal.fire(
          "Error",
          json.message.includes(":")
            ? json.message.split(":")[1].trim()
            : json.message || "Failed to delivered"
        );
        return;
      }

      setData((prev) => {
        if (!prev) return prev;

        // ✅ LIST PAGE
        if (Array.isArray(prev)) {
          return prev.map((item) =>
            item.id === order.id ? { ...item, status: "delivered" } : item
          ) as StateFor<T>;
        }

        // ✅ SINGLE PAGE
        if (prev.id === order.id) {
          return { ...prev, status: "delivered" } as StateFor<T>;
        }

        return prev;
      });

      Swal.fire("Success", json.message || "Delivered", "success");

      // Call onSuccess callback if provided
      if (onSuccess) {
        await onSuccess();
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  };

  return (
    <Button variant="primary" onClick={handleDeliver}>
      Delivered
    </Button>
  );
};

export default InvoiceDeliver;
