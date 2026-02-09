import SIngleSales from "@/components/invoice/InvoiceDetails";
import { IStock } from "@/hooks/inventory/useStokes";
import { ICustomer } from "@/hooks/useCustomers";
import React from "react";
interface Params {
  id: string;
}

export interface OrderResponse {
  data: OrderData;
}

export interface OrderData {
  id: number;
  customer_id: number;
  order_number: string;
  sub_total: number;
  grand_total: number;
  vat_amount: number;
  extra_discount: number;
  discount_amount: number;
  payable_amount: number;
  paid_amount: number;
  due_amount: number;
  payment_method: string | null;
  note: string | null;
  discount_type: string | null;
  payment_status: string;
  status: string;
  created_at: string;
  updated_at: string;
  customer: ICustomer;
  products: OrderProduct[];
  billing: Billing;
  sales_person: string | null;
  order_date: string;
  due_clear_date: string | null;
  due_pay_date: string | null;
}

// export interface OrderProduct {
//   id: number;
//   order_id: number;
//   product_id: number;
//   stock_id: number;
//   product: ProductInfo;
//   stock: IStock;
//   quantity: number;
//   unite_price: string;
//   sub_total: string;
//   grand_total: string;
//   discount: string;
//   total_discount: string;
//   total_vat: string;
//   status: string;
//   note: string | null;
//   created_at: string;
//   updated_at: string;
// }

export interface ProductInfo {
  id: number;
  name: string;
}

export interface Billing {
  id: number;
  order_id: number;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  billing_number: string;
  billing_address: string;
  created_at: string;
  updated_at: string;
}

export interface OrderProduct {
  id: number;
  product_id: number;
  stock_id: number;
  quantity: number;
  unite_price: string;
  sub_total: string;
  grand_total: string;
  discount: string;
  discount_type: string;
  total_discount: string;
  total_vat: string;
  refund_quantity?: number;
  product: {
    id: number;
    name: string;
  };
  stock: {
    id: number;
    batch_no: string;
    unit_price: string;
    available_quantity: number;
    purchase_price: string | null;
  };
}

const page = async ({ params }: { params: Promise<Params> }) => {
  const { id } = await params;
  return (
    <div>
      <SIngleSales id={id} />
    </div>
  );
};

export default page;
