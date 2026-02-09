"use client";
import React, { Dispatch, SetStateAction, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { OrderInterface } from "@/hooks/orders/useOrders";
// Adjust the import path to where your ProductAndRefund component is located
// For example: import ProductAndRefund from "./ProductAndRefund";
import ProductAndRefund from "./ProductAndRefund";
import { OrderData } from "@/app/(dashboard)/invoice/list/[id]/page";

interface RefundModalProps {
  order: OrderInterface;
  setOrder: Dispatch<SetStateAction<OrderInterface | null>>;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  refundMode: boolean; // This will essentially always be true when modal is open
  refundQuantities: Map<number, number>;
  setRefundQuantities: React.Dispatch<
    React.SetStateAction<Map<number, number>>
  >;
  token: string;
  canRefund: boolean;
  id: string;
  refetch: () => void;
}

const RefundModal: React.FC<RefundModalProps> = ({
  order,
  setOrder,
  open,
  setOpen,
  refundQuantities,
  setRefundQuantities,
  token,
  canRefund,
  id,
  refetch,
}) => {
  // Initialize quantities when modal opens (Same logic as OrderDetailsView)
  useEffect(() => {
    if (open && order?.products) {
      const map = new Map();
      // We map using stock.id because ProductAndRefund uses stock.id for logic
      order.products.forEach((p) => {
        // Ensure we are accessing the correct ID structure.
        // In some interfaces it might be p.stock.id or p.id depending on your API response consistency.
        // based on your provided ProductAndRefund code, it uses p.stock.id
        const key = p.stock?.id || p.id;
        map.set(key, p.quantity);
      });
      setRefundQuantities(map);
    }
  }, [open, order, setRefundQuantities]);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-50 p-0">
        <div className="p-6">
          <AlertDialogHeader className="mb-4">
            <AlertDialogTitle>Process Refund</AlertDialogTitle>
            <AlertDialogDescription>
              Adjust quantities below to calculate the refund amount.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Reuse the Logic Component */}
          <ProductAndRefund
            refetch={refetch}
            id={id}
            // Cast OrderInterface to OrderData if types are compatible,
            // or ensure ProductAndRefund accepts OrderInterface
            order={order as unknown as OrderData}
            refundMode={true} // Always valid inside this modal
            setRefundMode={(isActive) => {
              // When ProductAndRefund calls setRefundMode(false) (on cancel or success),
              // we close the modal.
              if (!isActive) {
                setOpen(false);
                setOrder(null);
              }
            }}
            refundQuantities={refundQuantities}
            setRefundQuantities={setRefundQuantities}
            token={token}
            canRefund={canRefund}
          />
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default RefundModal;
