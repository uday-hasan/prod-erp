"use client";

import React, { useState, useEffect } from "react";
import DraftProductTable from "./DraftProductTable";
import DraftInvoicePart from "./DraftPart";
import { Product } from "@/hooks/inventory/useProducts";
import useCheckPermission from "@/hooks/useCheckPermission";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Unauthorized from "../auth/Unauthorized";
import { useSearchParams } from "next/navigation";
import { DRAFT_ORDER_API } from "@/api/api";

export interface DraftItem extends Omit<Product, 'discount_value' | 'discount_type'> {
  uniqueId: string; // product.id as string
  quantity: number;
  subtotal: number;
  discount_value: number;
  discount_type: "percent" | "fixed";
  total_discount: number;
  total: number;
}

const DraftInvoice: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const draftCreate = checkAccess("draft_order.create");
  const searchParams = useSearchParams();
  const draftid = searchParams.get("draftid");
  const { token } = useSelector((state: RootState) => state.user);

  const [draftItems, setDraftItems] = useState<DraftItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [selectedSalesPerson, setSelectedSalesPerson] = useState<any | null>(
    null
  );
  const [additionalNote, setAdditionalNote] = useState<string>("");
  const [orderDate, setOrderDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);

  // Fetch draft data if draftid exists
  useEffect(() => {
    if (draftid && token) {
      fetchDraftData();
    }
  }, [draftid, token]);

  const fetchDraftData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${DRAFT_ORDER_API}/${draftid}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();

      if (result.success && result.data) {
        const draft = result.data;

        // Set customer
        if (draft.customer) {
          setSelectedCustomer(draft.customer);
        }

        // Set sales person
        if (draft.sales_person) {
          setSelectedSalesPerson(draft.sales_person);
        }

        // Set note
        if (draft.note) {
          setAdditionalNote(draft.note);
        }

        // Set order date
        if (draft.order_date) {
          setOrderDate(new Date(draft.order_date));
        }

        console.log({ draft })

        // Set draft items from details
        if (draft.details && draft.details.length > 0) {
          // Calculate total quantity to derive average price
          const totalQuantity = draft.details.reduce((sum: number, d: any) => sum + Number(d.quantity), 0);

          const items: DraftItem[] = draft.details.map((detail: any) => {
            const product = detail.product;
            const quantity = Number(detail.quantity) || 0;
            const discountValue = Number(detail.discount) || 0;
            const discountType = detail.discount_type === "flat" ? "fixed" : "percent";

            // Calculate unit price from sub_total divided by total quantity
            // This gives us the average price per unit across all items
            const price = Number(detail?.product?.selling_price || 0);

            const subtotal = price * quantity;
            const totalDiscount = discountType === "percent"
              ? (subtotal * discountValue) / 100
              : discountValue * quantity;
            const total = subtotal - totalDiscount;

            return {
              ...product,
              selling_price: price.toString(),
              uniqueId: String(product.id),
              quantity,
              subtotal,
              discount_value: discountValue,
              discount_type: discountType,
              total_discount: totalDiscount,
              total,
              product_grade: detail.product_grade || "",
            };
          });

          setDraftItems(items);
        }
      }
    } catch (error) {
      console.error("Error fetching draft data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Add product to draft (no stock)
  const addToDraft = (product: Product, qty: number = 1) => {
    if (qty <= 0) return;
    const uniqueId = String(product.id);
    const price = Number(product.selling_price) || 0;

    setDraftItems((prev) => {
      const idx = prev.findIndex((p) => p.uniqueId === uniqueId);
      if (idx > -1) {
        const copy = [...prev];
        const newQty = copy[idx].quantity + qty;
        const subtotal = newQty * price;
        const totalDiscount = copy[idx].discount_type === "percent"
          ? (subtotal * copy[idx].discount_value) / 100
          : copy[idx].discount_value * newQty;
        const total = subtotal - totalDiscount;

        copy[idx] = {
          ...copy[idx],
          quantity: newQty,
          subtotal,
          total_discount: totalDiscount,
          total,
        };
        return copy;
      }
      const newItem: DraftItem = {
        ...product,
        uniqueId,
        quantity: qty,
        subtotal: qty * price,
        discount_value: 0,
        discount_type: "percent",
        total_discount: 0,
        total: qty * price,
      };
      return [...prev, newItem];
    });
  };

  const updateQuantity = (productId: number, newQuantity: number) => {
    const uid = String(productId);
    if (newQuantity <= 0) {
      // remove
      setDraftItems((prev) => prev.filter((i) => i.uniqueId !== uid));
      return;
    }
    setDraftItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === uid) {
          const price = Number(item.selling_price);
          const subtotal = newQuantity * price;
          const totalDiscount = item.discount_type === "percent"
            ? (subtotal * item.discount_value) / 100
            : item.discount_value * newQuantity;
          const total = subtotal - totalDiscount;

          return {
            ...item,
            quantity: newQuantity,
            subtotal,
            total_discount: totalDiscount,
            total,
          };
        }
        return item;
      })
    );
  };

  const updateItemDiscount = (productId: number, discount: number) => {
    setDraftItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === String(productId)) {
          const price = Number(item.selling_price);
          const subtotal = item.quantity * price;
          const totalDiscount = item.discount_type === "percent"
            ? (subtotal * discount) / 100
            : discount * item.quantity;
          const total = subtotal - totalDiscount;

          return {
            ...item,
            discount_value: discount,
            total_discount: totalDiscount,
            total,
          };
        }
        return item;
      })
    );
  };

  const updateDiscountType = (productId: number, newType: "percent" | "fixed") => {
    setDraftItems((prev) =>
      prev.map((item) => {
        if (item.uniqueId === String(productId)) {
          const price = Number(item.selling_price);
          const subtotal = item.quantity * price;
          const totalDiscount = newType === "percent"
            ? (subtotal * item.discount_value) / 100
            : item.discount_value * item.quantity;
          const total = subtotal - totalDiscount;

          return {
            ...item,
            discount_type: newType,
            total_discount: totalDiscount,
            total,
          };
        }
        return item;
      })
    );
  };

  const removeItem = (uniqueId: string) => {
    setDraftItems((prev) => prev.filter((i) => i.uniqueId !== uniqueId));
  };

  const calculateTotals = () => {
    const subtotal = draftItems.reduce(
      (s, it) => s + Number(it.subtotal || 0),
      0
    );
    const totalDiscount = draftItems.reduce(
      (s, it) => s + Number(it.total_discount || 0),
      0
    );
    const total = subtotal - totalDiscount;

    return {
      subtotal: subtotal.toFixed(2),
      discount: totalDiscount.toFixed(2),
      total: total.toFixed(2),
    };
  };

  const totals = calculateTotals();

  return draftCreate ? (
    <div className="min-h-[80vh] max-h-[85vh] overflow-y-auto print:bg-white">
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 lg:gap-6 print:hidden">
        <DraftProductTable draftItems={draftItems} addToDraft={addToDraft} />

        <DraftInvoicePart
          draftItems={draftItems}
          setDraftItems={setDraftItems}
          updateQuantity={updateQuantity}
          updateItemDiscount={updateItemDiscount}
          updateDiscountType={updateDiscountType}
          removeItem={removeItem}
          totals={totals}
          selectedCustomer={selectedCustomer}
          setSelectedCustomer={setSelectedCustomer}
          selectedSalesPerson={selectedSalesPerson}
          setSelectedSalesPerson={setSelectedSalesPerson}
          additionalNote={additionalNote}
          setAdditionalNote={setAdditionalNote}
          orderDate={orderDate}
          setOrderDate={setOrderDate}
          draftid={draftid}
          loading={loading}
        />
      </div>
    </div>
  ) : (
    <Unauthorized requiredPermission="draft" />
  );
};

export default DraftInvoice;
