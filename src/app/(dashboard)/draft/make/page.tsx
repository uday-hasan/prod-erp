import React from "react";
import { Product } from "@/hooks/inventory/useProducts";

import Invoice from "@/components/invoice/Invoice";
import { IStock } from "@/hooks/inventory/useStokes";
import DraftInvoice from "@/components/draft/Draft";

export interface InvoiceItem extends Product {
  uniqueId: string; // product_id-stock_id
  stock_id: number;
  stock_batch: string;
  quantity: number;
  selected_stock: IStock;
  itemDiscount: number;
  subtotal: number;
  taxAmount: number;
  taxType: "exclusive" | "inclusive";
  total: number;
}

const DraftPage: React.FC = () => {
  return <DraftInvoice />;
};

export default DraftPage;
