import { recalculateRefund } from "./InvoiceDetails";
import { ORDER_API } from "@/api/api";
import { Package, ShoppingCart } from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { OrderData } from "@/app/(dashboard)/invoice/list/[id]/page";
import Swal from "sweetalert2";
import { Button } from "../ui/button";
import { useState } from "react";
import AdditionalNoteModal from "./AdditionalNoteModal";
import { toast } from "sonner";

const ProductAndRefund = ({
  refundMode,
  id,
  order,
  refundQuantities,
  setRefundMode,
  setRefundQuantities,
  setOrder,
  token,
  canRefund,
  onRefundSuccess,
  refetch,
}: {
  id: string;
  canRefund: boolean;
  order: OrderData;
  refundQuantities: Map<number, number>;
  setRefundMode: (mode: boolean) => void;
  setRefundQuantities: React.Dispatch<
    React.SetStateAction<Map<number, number>>
  >;
  setOrder?: React.Dispatch<React.SetStateAction<OrderData>>;
  token: string;
  refundMode: boolean;
  onRefundSuccess?: () => void;
  refetch?: () => void;
}) => {
  const [note, setNote] = useState({
    open: false,
    note: "",
  });
  const handleRefundSubmit = async () => {
    // Filter out products that are already fully refunded (quantity === 0)
    const activeProducts = order.products.filter(
      (product) => product.quantity > 0
    );

    // Validate: At least one product must have quantity > 0
    const hasValidProduct = activeProducts.some((product) => {
      const newQty = refundQuantities.get(product.stock.id) ?? product.quantity;
      return newQty > 0;
    });

    if (!hasValidProduct) {
      toast.error("At least one product must have a quantity greater than 0!", {
        position: "top-center",
      });
      return;
    }

    // Calculate totals for preview using only active products
    const totalAmount = activeProducts.reduce((sum, product) => {
      const newQty = refundQuantities.get(product.stock.id) ?? product.quantity;
      const unitPrice = Number(product.unite_price);
      // Handle division by zero - if originalQty is 0, per-unit values should be 0
      // Note: originalQty is not directly available here, but the recalculateRefund function handles per-unit calculations.
      // This totalAmount is just for the paidAmount field in the payload, representing the new total value of kept items.
      return sum + newQty * unitPrice;
    }, 0);

    const payload = recalculateRefund({
      orderProducts: activeProducts, // Only pass products that are not fully refunded
      refundQuantities, // Map(stockId → new quantity to keep)
      discountType: order.discount_type, // Use order's discount_type (can be null)
      extraDiscount: Number(order.extra_discount) || 0,
      paidAmount: totalAmount, // Set paid_amount to match new total
      note: note.note,
    });

    // console.log("Final Refund Payload:", JSON.stringify(payload, null, 2));

    // Check if there are any products in the payload
    if (payload.stocks.length === 0) {
      alert("No products to refund! Please adjust quantities.");
      return;
    }
    // return;
    try {
      const res = await fetch(`${ORDER_API}/refund/${id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success || res.ok) {
        setRefundMode(false);
        setRefundQuantities(new Map());
        Swal.fire(data.message || "Refund Success");
        if (onRefundSuccess) {
          onRefundSuccess();
        }
      } else {
        if (refetch) {
          refetch();
        }
        toast(data.message || "Refund failed", {
          position: "top-center",
        });
      }
    } catch (error) {
      console.error("Refund error:", error);
      toast("Something went wrong!", {
        position: "top-center",
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-orange-600" />
          Products ({order?.products?.length})
        </h2>

        {refundMode && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefundSubmit}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition-colors"
            >
              Process Refund
            </button>
            <Button
              variant={"outline"}
              onClick={() => setNote({ open: true, note: "" })}
            >
              Add note
            </Button>
            <button
              onClick={() => {
                setRefundMode(false);
                setRefundQuantities(new Map());
              }}
              className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {order?.products?.map((product) => {
          // Current quantity shown (in refund mode, from map; otherwise original)
          const currentQty = refundMode
            ? refundQuantities.get(product.stock.id) ?? product.quantity
            : product.quantity;

          const handleQtyChange = (val: number) => {
            const newQty = Math.min(Math.max(val, 0), product.quantity);
            setRefundQuantities((prev: Map<number, number>) => {
              const newMap = new Map(prev);
              newMap.set(product.stock.id, newQty);
              return newMap;
            });
          };

          return (
            <div
              key={product.id}
              className="flex items-start gap-4 p-4 bg-orange-50 border border-orange-200 rounded-lg"
            >
              <div className="w-12 h-12 bg-orange-200 rounded-lg flex items-center justify-center flex-shrink-0">
                <Package className="w-6 h-6 text-orange-700" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {product.product.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Price: {formatCurrency(product.unite_price)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Stock: {product.stock.batch_no || "N/A"}
                    </p>
                    {!refundMode ? (
                      product.quantity === 0 ? (
                        <>
                          <p className="text-sm text-red-600 font-semibold mt-1">
                            Fully Refunded
                          </p>
                          <p className="text-xs text-gray-600 mt-1">
                            Ordered Quantity: {product.refund_quantity ?? 0}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm text-gray-600 mt-1">
                            Quantity: {product.quantity} ×{" "}
                            {formatCurrency(product.unite_price)}
                          </p>
                          {(product.refund_quantity ?? 0) > 0 && (
                            <p className="text-sm text-orange-600 font-semibold">
                              Refund Quantity: {product.refund_quantity}
                            </p>
                          )}
                        </>
                      )
                    ) : (
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => handleQtyChange(currentQty - 1)}
                          disabled={currentQty <= 0}
                          className="w-7 h-7 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed rounded flex items-center justify-center text-gray-700 font-bold"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={currentQty}
                          onChange={(e) =>
                            handleQtyChange(Number(e.target.value) || 0)
                          }
                          min={0}
                          max={product.quantity}
                          className="w-16 text-center border border-gray-300 rounded-md text-sm py-1 px-2"
                        />
                        <button
                          onClick={() => handleQtyChange(currentQty + 1)}
                          disabled={currentQty >= product.quantity}
                          className="w-7 h-7 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed rounded flex items-center justify-center text-gray-700 font-bold"
                        >
                          +
                        </button>
                        <span className="text-xs text-gray-500">
                          / {product.quantity}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {formatCurrency(product.grand_total)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs mt-2">
                  <div>
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-semibold text-gray-900 ml-1">
                      {formatCurrency(product.sub_total)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">VAT:</span>
                    <span className="font-semibold text-gray-900 ml-1">
                      {formatCurrency(product.total_vat)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Discount:</span>
                    <span className="font-semibold text-gray-900 ml-1">
                      {formatCurrency(product.total_discount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {note.open && (
        <AdditionalNoteModal
          open={note.open}
          setOpen={() => setNote((prev) => ({ ...prev, open: false }))}
          note={note.note}
          setNote={(note) => setNote((prev) => ({ ...prev, note }))}
        />
      )}
    </div>
  );
};

export default ProductAndRefund;
