import { InvoiceItem } from "@/app/(dashboard)/invoice/page";
import { Product, useProducts } from "@/hooks/inventory/useProducts";
import React, { useEffect, useRef, useState } from "react";
import ProductTable from "./ProductTable";
import InvoicePart from "./InvoicePart";
import PrintPreview from "./PrintPreview";
import { ICustomer } from "@/hooks/useCustomers";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import { IStaff } from "@/hooks/human-resource/useStaff";
import { IStock } from "@/hooks/inventory/useStokes";
import { useRouter, useSearchParams } from "next/navigation";
import { allocateStocksForDraft } from "@/lib/stock-allocation";
import { DRAFT_ORDER_API, ORDER_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { toast } from "sonner";
import StockWarningModal, { StockIssue } from "./StockWarningModal"; // Import the modal

const Invoice = () => {
  const { checkAccess } = useCheckPermission();
  const orderCreate = checkAccess("order.create");
  const searchParams = useSearchParams();
  const draftId = searchParams.get("draft_id");
  const invoiceId = searchParams.get("invoiceId");

  const {
    data: allProducts,
    loading: productsLoading,
    filters,
    page,
    perPage,
    setFilters,
    setPage,
    total,
    refetch,
  } = useProducts({
    hasPermission: true,
    perPage: draftId || invoiceId ? 1000 : 20,
  });

  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<ICustomer | null>(
    null
  );
  const [selectedSalesPerson, setSelectedSalesPerson] = useState<IStaff | null>(
    null
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  // VAT/Tax Type State
  const [vatTaxType, setVatTaxType] = useState<"vat" | "tax" | "none">("vat");

  // New State for Stock Warnings
  const [stockIssues, setStockIssues] = useState<StockIssue[]>([]);
  const [showStockWarning, setShowStockWarning] = useState(false);

  // Edit Mode State
  const [isEditMode, setIsEditMode] = useState(false);
  const [originalInvoiceItems, setOriginalInvoiceItems] = useState<
    InvoiceItem[]
  >([]);
  const [originalOrderData, setOriginalOrderData] = useState<any>(null);

  const [additionalDiscount, setAdditionalDiscount] = useState<{
    additional_discount_type: "order_percent" | "order_flat" | null;
    additional_discount_value: number;
    applied: boolean;
  }>({
    additional_discount_type: null,
    additional_discount_value: 0,
    applied: false,
  });

  const printContentRef = useRef<HTMLDivElement | null>(null);

  // ... (calculateItemTotals and calculateInvoiceTotals remain the same)
  const calculateItemTotals = (
    product: Product,
    qty: number,
    stock: IStock,
    discountValue: number = 0
  ) => {
    // const unitPrice = Number(stock.unit_price) || 0;
    const unitPrice = Number(product.selling_price) || 0;
    const subtotal = unitPrice * qty;
    const taxPercent = Number(product.tax_percent) || 0;

    let taxAmount = 0;
    let totalBeforeDiscount = 0;

    // Calculate tax based on global vatTaxType instead of product.tax_type
    if (vatTaxType !== "none") {
      // Always treat as exclusive when vatTaxType is vat or tax
      taxAmount = (subtotal * taxPercent) / 100;
      totalBeforeDiscount = subtotal + taxAmount;
    } else {
      // No tax when vatTaxType is none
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

  const calculateInvoiceTotals = () => {
    // ... (Keep existing logic)
    let subtotal = 0;
    let totalTax = 0;
    let totalDiscount = 0;

    invoiceItems.forEach((item) => {
      // const price = Number(item.selected_stock.unit_price) || 0;
      const price = Number(item.selling_price) || 0;
      const qty = item.quantity;

      subtotal += price * qty;

      // Only calculate tax if vatTaxType is not 'none'
      // All items are treated the same way based on global vatTaxType
      if (vatTaxType !== "none") {
        totalTax += (Number(item.tax_percent) / 100) * qty * price || 0;
      }

      if (item.discount_type === "percent") {
        totalDiscount += ((price * item.itemDiscount) / 100) * qty;
      } else {
        totalDiscount += (Number(item.itemDiscount) || 0) * qty;
      }
    });

    let total = subtotal - totalDiscount + totalTax;
    let additionalDiscountValue = 0;
    if (additionalDiscount.applied) {
      if (additionalDiscount.additional_discount_type === "order_flat") {
        additionalDiscountValue = additionalDiscount.additional_discount_value;
      } else if (
        additionalDiscount.additional_discount_type === "order_percent"
      ) {
        additionalDiscountValue =
          (subtotal * additionalDiscount.additional_discount_value) / 100;
      }
    }
    total -= additionalDiscountValue;
    const paid = paidAmount || 0;
    const due = total - paid;

    return {
      subtotal: subtotal.toFixed(2),
      tax: totalTax.toFixed(2),
      discount: totalDiscount.toFixed(2),
      total: total.toFixed(2),
      paid: paid.toFixed(2),
      due: due.toFixed(2),
      additionalDiscountValue,
    };
  };
  const totals = calculateInvoiceTotals();
  const { token, user } = useSelector((state: RootState) => state.user);
  const router = useRouter();
  useEffect(() => {
    const fetchDraftAndAllocate = async () => {
      if (
        !draftId ||
        productsLoading ||
        !allProducts ||
        allProducts.length === 0
      )
        return;

      try {
        const response = await fetch(`${DRAFT_ORDER_API}/${draftId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "content-type": "application/json",
            Accept: "application/json",
          },
        });
        const result = await response.json();

        if (result.success && result.data) {
          if (result.data.status !== "pending") {
            router.push("/invoice");
            return;
          }
          const draftData = result.data;

          if (draftData.customer) {
            setSelectedCustomer(draftData.customer);
          }

          if (draftData.sales_person) {
            setSelectedSalesPerson(draftData.sales_person);
          }

          // 1. Get Allocated Items based on available stock
          const allocatedItems = allocateStocksForDraft(
            draftData.details,
            allProducts
          );
          console.log(allocatedItems);
          setInvoiceItems(allocatedItems);

          // 2. COMPARE Requested vs Allocated
          const issues: StockIssue[] = [];

          // Assuming draftData.details is an array of requested products
          // Structure might be: { product_id: number, quantity: number, product: { name: string } }
          draftData.details.forEach((requestedItem: any) => {
            // Calculate how many were actually added to the invoice for this product ID
            // We match by product ID (item.id in InvoiceItem corresponds to product.id)
            const totalAllocatedQty = allocatedItems
              .filter((item) => item.id === requestedItem.product_id)
              .reduce((sum, item) => sum + item.quantity, 0);

            const requestedQty = Number(requestedItem.quantity);

            // Check for discrepancies
            if (totalAllocatedQty === 0) {
              issues.push({
                productName: requestedItem.product?.name || "Unknown Product",
                requested: requestedQty,
                allocated: 0,
                status: "out_of_stock",
              });
            } else if (totalAllocatedQty < requestedQty) {
              issues.push({
                productName: requestedItem.product?.name || "Unknown Product",
                requested: requestedQty,
                allocated: totalAllocatedQty,
                status: "partial",
              });
            }
          });

          // 3. Show Modal if there are issues
          if (issues.length > 0) {
            setStockIssues(issues);
            setShowStockWarning(true);
          }
        }
      } catch (error) {
        console.error("Failed to load draft", error);
        toast.error("Failed to load draft details");
      }
    };

    fetchDraftAndAllocate();
  }, [draftId, productsLoading, allProducts]);

  // Fetch and populate invoice data for editing
  useEffect(() => {
    const fetchInvoiceAndPopulate = async () => {
      if (
        !invoiceId ||
        productsLoading ||
        !allProducts ||
        allProducts.length === 0
      )
        return;

      try {
        const response = await fetch(`${ORDER_API}/${invoiceId}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const result = await response.json();

        if (result.success && result.data) {
          const orderData = result.data;

          // Check if order can be edited
          if (
            orderData.status !== "pending" &&
            orderData.status !== "approved"
          ) {
            router.push("/invoice/list");
            toast.error("Only pending or approved orders can be edited");
            return;
          }

          setIsEditMode(true);
          setOriginalOrderData(orderData);

          // Set customer and sales person
          if (orderData.billing?.customer_id) {
            setSelectedCustomer({
              id: orderData.billing.customer_id,
              name: orderData.billing.customer_name,
              email: orderData.billing.customer_email,
              phone: orderData.billing.customer_phone,
            } as ICustomer);
          }

          if (orderData.sales_person) {
            setSelectedSalesPerson(orderData.sales_person);
          }

          // Convert order products to invoice items
          const items: InvoiceItem[] = orderData.products.map(
            (product: any) => {
              const matchedProduct = allProducts.find(
                (p) => p.id === product.product_id
              );

              if (!matchedProduct) {
                console.warn(
                  `Product ${product.product_id} not found in products list`
                );
              }

              const stock = product.stock;
              const uniqueId = `${product.product_id}-${stock.id}`;

              // Calculate per-unit values from totals
              const quantity = product.quantity;
              const unitPrice = Number(product.unite_price);
              const purchasePrice = Number(stock.purchase_price || 0);
              const calcTax =
                Number(quantity) > 0
                  ? ((Number(product.total_vat) || 0) * 100) /
                    (Number(quantity) * Number(product.unite_price || 0))
                  : 0;
              console.log({ calcTax });
              const vatPerUnit = calcTax;
              const discountPerUnit =
                quantity > 0 ? Number(product.total_discount) / quantity : 0;
              console.log(product);

              return {
                uniqueId,
                id: product.product_id,
                name:
                  matchedProduct?.name ||
                  product.product?.name ||
                  "Unknown Product",
                selling_price: unitPrice.toString(),
                tax_percent: vatPerUnit.toString(),
                tax_type: matchedProduct?.tax_type || "exclusive",
                discount_type:
                  product.discount_type === "flat" ? "fixed" : "percent",
                discount_value: product.discount?.toString() || "0",
                stock_id: stock.id,
                stock_batch: stock.batch_no || "N/A",
                quantity: quantity,
                itemDiscount: Number(product.discount) || 0,
                subtotal: quantity * unitPrice,
                taxAmount: Number(product.total_vat),
                taxType:
                  (matchedProduct?.tax_type as "exclusive" | "inclusive") ||
                  "exclusive",
                total: Number(product.grand_total),
                selected_stock: stock,
                vat_tax_type: vatTaxType,
                product_grade:
                  product.product_grade || matchedProduct?.product_grade,
              } as InvoiceItem;
            }
          );

          setInvoiceItems(items);
          setOriginalInvoiceItems(items);

          // Set paid amount
          setPaidAmount(orderData.paid_amount || 0);

          // Set additional discount
          if (orderData.extra_discount > 0) {
            setAdditionalDiscount({
              additional_discount_type:
                orderData.discount_type === "percent"
                  ? "order_percent"
                  : "order_flat",
              additional_discount_value: orderData.extra_discount,
              applied: true,
            });
          }
        }
      } catch (error) {
        console.error("Failed to load invoice", error);
        toast.error("Failed to load invoice details");
        router.push("/invoice/list");
      }
    };

    fetchInvoiceAndPopulate();
  }, [invoiceId, productsLoading, allProducts]);

  // Removed auto-fill of paid amount - now defaults to 0, full amount goes to due
  // User can manually enter paid amount which will reduce from due

  const addToInvoice = (product: Product, stock: IStock, quantity: number) => {
    const uniqueId = `${product.id}-${stock.id}`;
    const existingItemIndex = invoiceItems.findIndex(
      (item) => item.uniqueId === uniqueId
    );
    if (existingItemIndex > -1) {
      const updatedItems = [...invoiceItems];
      const newQuantity = updatedItems[existingItemIndex].quantity + quantity;

      const { subtotal, taxAmount, total } = calculateItemTotals(
        product,
        newQuantity,
        stock,
        parseFloat(updatedItems[existingItemIndex].discount_value) || 0
      );

      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: newQuantity,
        subtotal,
        taxAmount,
        total,
      };
      setInvoiceItems(updatedItems);
    } else {
      const discountVal = parseFloat(product.discount_value) || 0;
      const { subtotal, taxAmount, total } = calculateItemTotals(
        product,
        quantity,
        stock,
        discountVal
      );

      const newItem: InvoiceItem = {
        uniqueId: uniqueId,
        ...product,
        stock_id: stock.id,
        stock_batch: `${stock?.batch_no ?? "N/A"}`,
        quantity: quantity,
        itemDiscount: discountVal,
        discount_value: product.discount_value,
        discount_type: product.discount_type,
        subtotal,
        taxAmount,
        taxType: product.tax_type as "exclusive" | "inclusive",
        total,
        selected_stock: stock,
        vat_tax_type: vatTaxType,
      };
      setInvoiceItems([...invoiceItems, newItem]);
    }
  };

  return (
    <div className="min-h-[80vh] max-h-[85vh] overflow-y-auto print:bg-white relative">
      {/* Add the Modal here */}
      <StockWarningModal
        isOpen={showStockWarning}
        onClose={() => setShowStockWarning(false)}
        issues={stockIssues}
      />

      {orderCreate ? (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 lg:gap-6 print:hidden">
          <ProductTable
            products={allProducts}
            setQuantity={setQuantity}
            invoiceItems={invoiceItems}
            addToInvoice={addToInvoice}
            filters={filters}
            page={page}
            perPage={perPage}
            productLoading={productsLoading}
            setFilters={setFilters}
            setPage={setPage}
            total={total}
          />

          <InvoicePart
            refetch={refetch}
            calculateItemTotals={calculateItemTotals}
            invoiceItems={invoiceItems}
            paidAmount={paidAmount}
            setInvoiceItems={setInvoiceItems}
            setPaidAmount={setPaidAmount}
            setShowPrintPreview={setShowPrintPreview}
            totals={totals}
            selectedCustomer={selectedCustomer}
            setSelectedCustomer={setSelectedCustomer}
            additionalDiscount={additionalDiscount}
            setAdditionalDiscount={setAdditionalDiscount}
            selectedSalesPerson={selectedSalesPerson}
            setSelectedSalesPerson={setSelectedSalesPerson}
            vatTaxType={vatTaxType}
            setVatTaxType={setVatTaxType}
            isEditMode={isEditMode}
            invoiceId={invoiceId}
            originalInvoiceItems={originalInvoiceItems}
            originalOrderData={originalOrderData}
          />
        </div>
      ) : (
        <Unauthorized requiredPermission="order.create" />
      )}

      {showPrintPreview && (
        <PrintPreview
          invoiceItems={invoiceItems}
          printContentRef={printContentRef}
          setShowPrintPreview={setShowPrintPreview}
          totals={totals}
          selectedCustomer={selectedCustomer}
          setSelectedCustomer={setSelectedCustomer}
        />
      )}
    </div>
  );
};

export default Invoice;
