"use client";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import { OrderInterface, useOrders } from "@/hooks/orders/useOrders";
import { useRouter, useSearchParams } from "next/navigation";
import { ORDER_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import { setLoading } from "@/redux/features/user/userSlice";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import CustomActionDropdown from "../shared/custom/CustomActionDropdown";
import RefundModal from "./RefundModal";
import { OrderStatusCell } from "./OrderStatusCell";
import Link from "next/link";
import useMeta from "@/hooks/useMeta";
import PrintSalesOrders from "../report/PrintSalesOrders";
import { CustomPageLayout } from "../shared/custom/layouts/CustomPageLayout";
import { CustomTable } from "../shared/custom/table/CustomTable";
import { ColumnDef } from "../shared/custom/table/types";
import InvoiceListStat from "./InvoiceListStat";
import InvoiceListFilters from "./InvoiceListFilters";
import InvoiceReturn from "./InvoiceReturn";
import InvoiceOrderAmountCell from "./InvoiceOrderAmountCell";
import InvoiceDateUpdate from "./InvoiceDateUpdate";
import InvoiceListTableFooter from "./InvoiceListTableFooter";
import InvoiceDeliver from "./InvoiceDeliver";

const InvoiceList = () => {
  const { checkAccess } = useCheckPermission();
  const orderList = checkAccess("order.list");
  const orderView = checkAccess("order.view");
  const orderRefund = checkAccess("order.refund");
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta });
  const params = useSearchParams();

  const {
    data,
    setData,
    loading,
    filters,
    setFilters,
    page,
    setPage,
    total,
    perPage,
    refetch,
  } = useOrders({ hasPermission: orderList });

  const router = useRouter();
  const { token } = useSelector((state: RootState) => state.user);

  // Totals calculation
  const totals = {
    totalOrders: data?.length || 0,
    totalRevenue: data?.reduce((acc, o) => acc + o.grand_total, 0) || 0,
    totalDue: data?.reduce((acc, o) => acc + o.due_amount, 0) || 0,
    uniqueCustomers: new Set(data?.map((o) => o.customer_id) || []).size,
  };

  const [openReturnModal, setOpenReturnModal] = useState(false);
  const [openRefundableModal, setRefundableModal] = useState(false);
  const [openPrintModal, setOpenPrintModal] = useState(false);
  const [refundQuantities, setRefundQuantities] = useState<Map<number, number>>(
    new Map()
  );
  const [orderId, setOrderId] = useState<null | number>(null);
  const [selectedOrder, setSelectedOrder] = useState<null | OrderInterface>(
    null
  );
  const [openHandleStatus, setOpenHandleStatus] = useState(false);
  const [returnRemarks, setReturnRemarks] = useState("");
  const [returnLoading, setReturnLoading] = useState(false);

  useEffect(() => {
    const status = params.get("status");
    if (status) {
      setFilters((prev) => ({ ...prev, payment_status: status }));
    }
  }, [params]);

  const onReturn = async () => {
    // ... (Your existing logic)
    setLoading(true);
    try {
      const res = await fetch(`${ORDER_API}/return/${orderId} `, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token} `,
        },
        body: JSON.stringify({
          note: returnRemarks,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setData((prev) =>
          prev ? prev.map((o) => (o.id === orderId ? result.data : o)) : []
        );
        setOpenReturnModal(false);
        setOrderId(null);
        Swal.fire({
          title: result.message || "Order returned",
          text: "Order returned successfully",
          timer: 2500,
          icon: "success",
        });
      } else {
        setOpenReturnModal(false);
        refetch();
        Swal.fire({
          title: result.message || "Order returned faild",
          text: "Order returned faild",
          timer: 2500,
          icon: "error",
        });
      }
    } catch (error) {
      setOpenReturnModal(false);
      refetch();
      Swal.fire({
        title: "Something went wrong when trying to return order",
        text: "Order returned faild",
        timer: 2500,
        icon: "error",
      });
    } finally {
      setReturnLoading(false);
    }
  };

  // Define table columns
  const columns: ColumnDef<OrderInterface>[] = [
    {
      header: "Invoice Number",
      render: (order) => (
        <Link
          href={`/invoice/list/${order.id}?isPrint=true`}
          className="text-sm font-semibold text-gray-900 underline cursor-pointer"
        >
          {order.order_number}
        </Link>
      ),
    },
    {
      header: "Company And Billing",
      render: (order) => (
        <div className="flex items-center">
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">
              {order?.customer?.company_name ||
                `Customer #${order.customer_id} `}
            </p>
            <p className="text-sm font-medium text-gray-900">
              {order.customer_address?.name ||
                order?.customer?.name ||
                `Customer #${order.customer_id} `}
            </p>
            <p className="text-sm font-medium text-gray-900">
              {order.customer_address?.phone ||
                order?.customer?.phone ||
                order?.customer?.email ||
                `Customer ID#${order.customer_id} `}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Grand Total",
      className: "text-right",
      render: (order) => (
        <InvoiceOrderAmountCell
          order={order}
          setData={setData}
          refetch={refetch}
        />
      ),
    },
    {
      header: "Payment Status",
      className: "text-right",
      render: (order) => (
        <>
          {order.payment_status === "paid" ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <svg
                className="w-3 h-3 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              Paid
            </span>
          ) : order.payment_status === "partial" ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Partial
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
              Pending
            </span>
          )}
        </>
      ),
    },
    {
      header: "Status",
      render: (order) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
            order.status === "pending"
              ? "bg-orange-100 text-orange-800"
              : order.status === "approved"
              ? "bg-indigo-100 text-indigo-800"
              : order.status === "delivered"
              ? "bg-green-100 text-green-800"
              : order.status === "returned"
              ? "bg-purple-100 text-purple-800"
              : order.status === "canceled"
              ? "bg-red-100 text-red-800"
              : "bg-gray-100 text-gray-800"
          } `}
        >
          {order.status}
        </span>
      ),
    },
    {
      header: "Date",
      render: (order) => <InvoiceDateUpdate order={order} setData={setData} />,
    },
    {
      header: "Actions",
      className: "",
      visible: orderView || orderRefund,
      render: (order) => (
        <div className="flex justify-end">
          {order.status === "approved" && (
            <InvoiceDeliver
              order={order}
              setData={
                setData as Dispatch<SetStateAction<OrderInterface[] | null>>
              }
            />
          )}
          <CustomActionDropdown
            canView={orderView}
            handleView={() => router.push(`/invoice/list/${order.id}`)}
            canEdit={
              checkAccess("order.update") &&
              (order.status === "pending" || order.status === "approved")
            }
            handleEdit={() => router.push(`/invoice?invoiceId=${order.id}`)}
            canRefund={order.status === "delivered"}
            handleRefund={() => {
              setSelectedOrder(order);
              setRefundableModal(true);
            }}
            canReturn={order.status === "delivered"}
            handleReturn={() => {
              setOrderId(order.id);
              setOpenReturnModal(true);
            }}
            canUpdateStatus={
              checkAccess("order.update") &&
              (order.status === "pending" || order.status === "approved")
            }
            handleUpdateStatus={() => {
              setSelectedOrder(order);
              setOpenHandleStatus(true);
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      {orderList ? (
        <CustomPageLayout
          title="Invoice Management"
          subtitle="Track and manage all your orders in one place"
          statsCards={<InvoiceListStat orderList={orderList} totals={totals} />}
          filtersAndActions={
            <InvoiceListFilters
              data={data}
              filters={filters}
              setFilters={setFilters}
              orderList={orderList}
              setOpenPrintModal={setOpenPrintModal}
            />
          }
        >
          <CustomTable
            data={data || []}
            columns={columns}
            isLoading={loading}
            pagination={{
              currentPage: page,
              totalPages: Math.ceil(total / perPage),
              onPageChange: setPage,
              totalData: total,
            }}
            footer={<InvoiceListTableFooter data={data || []} />}
          />
        </CustomPageLayout>
      ) : (
        <Unauthorized requiredPermission="order.list" />
      )}

      {/* Modals */}
      {selectedOrder && openRefundableModal && (
        <RefundModal
          refetch={refetch}
          canRefund={orderRefund}
          order={selectedOrder}
          setOrder={setSelectedOrder}
          open={openRefundableModal}
          setOpen={setRefundableModal}
          refundMode={true}
          refundQuantities={refundQuantities}
          setRefundQuantities={setRefundQuantities}
          token={token!}
          id={selectedOrder.id.toString()}
        />
      )}
      {selectedOrder && openHandleStatus && (
        <OrderStatusCell
          refetch={refetch}
          order={selectedOrder}
          setOpen={setOpenHandleStatus}
          setOrder={setSelectedOrder}
          setData={setData}
          open={openHandleStatus}
        />
      )}
      <InvoiceReturn
        open={openReturnModal}
        setOpen={setOpenReturnModal}
        onReturn={() => {
          onReturn();
        }}
        loading={returnLoading}
        remarks={returnRemarks}
        setRemarks={setReturnRemarks}
      />
      <PrintSalesOrders
        open={openPrintModal}
        onClose={() => setOpenPrintModal(false)}
        landscape
        subjectDetails={{
          title: "",
          fields: [
            {
              label: "",
              value: "",
            },
          ],
        }}
        firstPageQuantity={12}
        otherPageQuantity={15}
        orders={
          [...(data || [])]?.map((order) => ({
            order_id: order.id,
            invoice_no: order.order_number,
            order_date: order.order_date,
            customer_id: order.customer_id,
            sub_total: order.sub_total,
            grand_total: order.grand_total,
            discount_amount: order.discount_amount,
            extra_discount: 0,
            vat_amount: order.vat_amount,
            paid_amount: order.paid_amount,
            due_amount: order.due_amount,
            payment_method: order.payment_method,
            payment_status: order.payment_status,
            status: order.status,
            sales_person_id: null,
            customer: order.customer,
          })) || []
        }
        dateRange={`${filters.start_date} to ${filters.end_date}`}
        reportTitle="Invoices"
      />
    </>
  );
};

export default InvoiceList;
