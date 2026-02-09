import { Product } from "@/hooks/inventory/useProducts";
import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
import { IStock } from "@/hooks/inventory/useStokes";

// Helper to calculate totals (copied logic from your component to be reusable)
const calculateItemTotalsHelper = (
  product: Product,
  qty: number,
  stock: IStock,
  discountValue: number
) => {
  const unitPrice = Number(product.selling_price) || 0;
  const subtotal = unitPrice * qty;
  const taxPercent = Number(product.tax_percent) || 0;

  let taxAmount = 0;
  let totalBeforeDiscount = 0;

  if (product.tax_type === "exclusive") {
    taxAmount = (subtotal * taxPercent) / 100;
    totalBeforeDiscount = subtotal + taxAmount;
  } else if (product.tax_type === "inclusive") {
    taxAmount = (subtotal * taxPercent) / 100;
    totalBeforeDiscount = subtotal;
  } else {
    totalBeforeDiscount = subtotal;
  }

  let discountAmount = 0;
  if (product.discount_type === "percent") {
    discountAmount = (subtotal * discountValue) / 100;
  } else {
    discountAmount = discountValue * qty;
  }

  const total = totalBeforeDiscount - discountAmount;

  return { subtotal, discountAmount, taxAmount, total };
};

export const allocateStocksForDraft = (
  draftDetails: any[], // The array from draft response
  inventoryProducts: Product[] // Your full product list with stocks
): InvoiceItem[] => {
  const generatedInvoiceItems: InvoiceItem[] = [];

  draftDetails.forEach((draftItem) => {
    // 1. Find the full product details (containing stocks)
    const fullProduct = inventoryProducts.find(
      (p) => p.id === draftItem.product_id
    );

    if (!fullProduct || !fullProduct.stocks) return;

    let remainingQtyNeeded = draftItem.quantity;

    // 2. Filter available stocks and Sort by date (Oldest First / FIFO)
    // Adjust sort logic based on your needs (imported_date or created_at)
    const availableStocks = fullProduct.stocks
      .filter((s) => s.status === "available" && s.available_quantity > 0)
      .sort(
        (a, b) =>
          new Date(a.imported_date || a.created_at || "").getTime() -
          new Date(b.imported_date || b.created_at || "").getTime()
      );

    // 3. Allocate Logic
    for (const stock of availableStocks) {
      if (remainingQtyNeeded <= 0) break;

      // Determine how much we can take from this stock batch
      const qtyToTake = Math.min(remainingQtyNeeded, stock.available_quantity);

      // Get discount from draft item, not from product
      const discountVal = parseFloat(draftItem.discount) || 0;
      const discountType = draftItem.discount_type === "flat" ? "fixed" : draftItem.discount_type || "percent";
      
      const { subtotal, taxAmount, total } = calculateItemTotalsHelper(
        { ...fullProduct, discount_type: discountType },
        qtyToTake,
        stock,
        discountVal
      );

      // Create the Invoice Item
      const newItem: InvoiceItem = {
        uniqueId: `${fullProduct.id}-${stock.id}`,
        ...fullProduct, // Spread product details
        stock_id: stock.id,
        stock_batch: stock.batch_no || `Batch #${stock.id}`,
        quantity: qtyToTake,
        itemDiscount: discountVal,
        discount_value: discountVal.toString(),
        discount_type: discountType,
        subtotal,
        taxAmount,
        taxType: fullProduct.tax_type as "exclusive" | "inclusive",
        total,
        selected_stock: stock,
      };

      generatedInvoiceItems.push(newItem);
      remainingQtyNeeded -= qtyToTake;
    }

    // Optional: If remainingQtyNeeded > 0 here, it means we ran out of stock
    // but the draft asked for more. The code above simply stops adding,
    // effectively adding "max available".
  });

  return generatedInvoiceItems;
};
