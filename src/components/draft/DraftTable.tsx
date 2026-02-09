"use client";
import React, { Dispatch, SetStateAction, useState } from "react";
import { Search, Package, User, Clock, XCircle } from "lucide-react";
import CustomPagination from "../shared/custom/CustomPagination";
import { useRouter } from "next/navigation";
import { useDraftOrders } from "@/hooks/draft-order/useDraftOrders";
import CustomActionDropdown from "../shared/custom/CustomActionDropdown";
import { Button } from "../ui/button";
import useCheckPermission from "@/hooks/useCheckPermission";
import DateFilter from "../shared/custom/DateFilter";
import CustomInput from "../shared/custom/CustomInput";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Unauthorized from "../auth/Unauthorized";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Input } from "../ui/input";
import { DRAFT_ORDER_API } from "@/api/api";
import Swal from "sweetalert2";
import { MenubarItem } from "../ui/menubar";
import { Textarea } from "../ui/textarea";

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString(),
    // time: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
};

const TableSkeleton = () => (
  <>
    {[...Array(5)].map((_, i) => (
      <tr key={i} className="border-b border-gray-100">
        <td className="px-6 py-4">
          <div className="h-4 w-28 bg-gray-200 rounded animate-pulse" />
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
        </td>
        <td className="px-6 py-4">
          <div className="h-6 w-16 bg-gray-200 rounded-full animate-pulse" />
        </td>
        <td className="px-6 py-4">
          <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
        </td>
      </tr>
    ))}
  </>
);

const EmptyState = () => (
  <tr>
    <td colSpan={6} className="px-6 py-20 text-center">
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Package className="w-10 h-10 text-gray-400" />
        </div>
        <p className="text-lg font-semibold text-gray-700">
          No orders found
        </p>
        <p className="text-sm text-gray-500">
          Your orders will appear here
        </p>
      </div>
    </td>
  </tr>
);

export default function DraftTableUI() {
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const OrderCreate = checkAccess("order.create");
  const draftOrderList = checkAccess("draft_order.list");

  const { data, loading, page, setPage, perPage, total, filters, setFilters, setData } =
    useDraftOrders({
      hasPermission: draftOrderList,
    });

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [cancelNote, setCancelNote] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const { token } = useSelector((state: RootState) => state.user);

  const handleCancelOrder = async () => {
    if (!selectedOrderId) return;
    setCancelLoading(true);
    try {
      const response = await fetch(`${DRAFT_ORDER_API}/${selectedOrderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: "canceled",
          note: cancelNote,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setData((prev) =>
          prev ? prev.map((o) => (o.id === selectedOrderId ? { ...o, status: "canceled" } : o)) : []
        );
        Swal.fire({
          title: "Success",
          text: "Order cancelled successfully",
          icon: "success",
          timer: 2000,
        });
        setCancelModalOpen(false);
        setCancelNote("");
        setSelectedOrderId(null);
      } else {
        Swal.fire("Error", result.message || "Failed to cancel order", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setCancelLoading(false);
    }
  };

  return draftOrderList ? <div className="min-h-screen bg-gray-50">
    {/* Page Header */}
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
      <p className="text-gray-600">Manage your temporarily saved orders</p>
    </div>

    {/* Search Filter */}
    <div className="mb-4 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      {/* Search */}
      <div className="flex items-center gap-3 w-full lg:w-1/3">
        <CustomInput
          placeholder="Search orders..."
          value={filters.order_number}
          onChange={(e) => {
            setFilters((prev) => ({ ...prev, name: e.target.value }));
            setPage(1);
          }}
        />
      </div>

      {/* Date Range */}
      <div className="flex items-center gap-3 w-full">
        <DateFilter filters={filters} setFilters={setFilters} mode="start-end" />
      </div>

    </div>


    {/* Data Table */}
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="w-full overflow-x-auto">
        <table className="min-w-[1100px] w-full table-auto">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap">
                Order Number
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap">
                Sales Person
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap">
                Customer
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap">
                Sub Total
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap">
                Grand Total
              </th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600 whitespace-nowrap">
                Status
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap">
                Date & Time
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 whitespace-nowrap">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading && <TableSkeleton />}

            {!loading && data?.length === 0 && <EmptyState />}

            {!loading &&
              data?.map((order) => {
                return (
                  <tr
                    key={order.id}
                    // onClick={() => onView(order.id)}
                    className="border-b border-gray-100 hover:bg-gray-50 h-full"
                  >
                    <td className="px-6 py-4 font-medium text-gray-700">
                      {order.order_number}
                    </td>

                    <td className="px-6 py-4 text-gray-600 ">
                      <p>Name: {order.sales_person?.name || "N/A"}</p>
                      <p>Email: {order.sales_person?.email || "N/A"}</p>
                      <p>Phone: {order.sales_person?.phone || "N/A"}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-600 ">
                      <p>Name: {order.customer?.name || "N/A"}</p>
                      <p>Email: {order.customer?.email || "N/A"}</p>
                      <p>Phone: {order.customer?.phone || "N/A"}</p>
                    </td>

                    <td className="px-6 py-4 text-gray-700">
                      ৳{order.sub_total}
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-900">
                      ৳{order.grand_total}
                    </td>

                    <td className="px-6 py-4 text-center ">
                      <span
                        className={`px-3 py-1 capitalize rounded-full text-xs text-center font-semibold ${order.status === "pending"
                          ? "bg-amber-100 text-amber-700"
                          : order.status === "canceled"
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                          }`}
                      >
                        {order.status}
                      </span>
                    </td>

                    {/* <DateUpdateCell order={order} setData={setData} /> */}
                    <td className="px-6 py-4 text-center">
                      {order.order_date}
                    </td>

                    <td className="flex py-4">
                      {OrderCreate && order.status === "pending" && (
                        <Button
                          variant={"primary"}
                          onClick={() => {
                            router.push(`/invoice?draft_id=${order.id}`);
                          }}
                        >
                          Make Invoice
                        </Button>
                      )}
                      <CustomActionDropdown
                        canView={true}
                        handleView={() => {
                          router.push("/draft/" + order.id);
                        }}
                        children={[
                          // order.status === "pending" && (
                          //   <MenubarItem
                          //     key="edit"
                          //     onClick={() => {
                          //       router.push(`/draft/make?draftid=${order.id}`);
                          //     }}
                          //     className="cursor-pointer hover:bg-amber-50 focus:bg-amber-50 transition-colors group"
                          //   >
                          //     <div className="flex items-center gap-3 w-full py-1">
                          //       <div className="w-8 h-8 rounded-md bg-amber-100 flex items-center justify-center group-hover:bg-amber-200 transition-colors">
                          //         <svg className="h-4 w-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          //         </svg>
                          //       </div>
                          //       <span className="text-sm font-medium text-gray-700 group-hover:text-amber-600">
                          //         Edit
                          //       </span>
                          //     </div>
                          //   </MenubarItem>
                          // ),
                          order.status === "pending" && (
                            <MenubarItem
                              key="cancel"
                              onClick={() => {
                                setSelectedOrderId(order.id);
                                setCancelModalOpen(true);
                              }}
                              className="cursor-pointer hover:bg-red-50 focus:bg-red-50 transition-colors group"
                            >
                              <div className="flex items-center gap-3 w-full py-1">
                                <div className="w-8 h-8 rounded-md bg-red-100 flex items-center justify-center group-hover:bg-red-200 transition-colors">
                                  <XCircle className="h-4 w-4 text-red-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700 group-hover:text-red-600">
                                  Cancel
                                </span>
                              </div>
                            </MenubarItem>
                          ),
                        ].filter(Boolean)}
                      />
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>

    {/* Pagination */}
    <div className="mt-6">
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />
    </div>

    {/* Cancel Confirmation Modal */}
    <AlertDialog open={cancelModalOpen} onOpenChange={setCancelModalOpen}>
      <AlertDialogContent className="bg-white border border-red-200 text-red-900 shadow-xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold text-red-700">
            Are you sure you want to cancel this order?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-red-600">
            This action cannot be undone. Please provide a reason for cancellation.
            <Textarea
              value={cancelNote}
              onChange={(e) => setCancelNote(e.target.value)}
              placeholder="Cancellation note"
              className="mt-3"
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-white text-red-700 border border-red-300 hover:bg-red-100">
            Keep Order
          </AlertDialogCancel>
          <Button
            disabled={cancelLoading}
            onClick={handleCancelOrder}
            className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelLoading ? "Cancelling..." : "Confirm Cancel"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

  </div> : <Unauthorized requiredPermission="" />;
}

function DateUpdateCell({
  order,
  setData,
}: {
  order: any;
  setData: Dispatch<SetStateAction<any[] | null>>;
}) {
  const [open, setOpen] = useState(false);
  const [dateInput, setDateInput] = useState(
    new Date(order.order_date).toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useSelector((state: RootState) => state.user);

  const { date } = formatDateTime(order.order_date);

  const onSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${DRAFT_ORDER_API}/${order.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_date: dateInput,
          status: order.status,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setData((prev) =>
          (prev || []).map((o) =>
            o.id === order.id
              ? {
                ...o,
                order_date: result.data.order_date,
              }
              : o
          )
        );
        Swal.fire({
          title: "Success",
          text: "Date updated successfully",
          icon: "success",
          timer: 1500,
        });
        setOpen(false);
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.log(error);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <td className="px-6 py-4 whitespace-nowrap">
      <div className="text-sm text-gray-900 font-medium flex items-center gap-2">
        <div>
          <div>{date}</div>
        </div>
        {order.status === "pending" && (
          <Button
            variant="primary"
            size="icon"
            className="h-6 w-6 text-white hover:bg-orange-50 ml-1 cursor-pointer"
            onClick={() => setOpen(true)}
          >
            <Clock className="w-3 h-3" />
          </Button>
        )}
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="border-orange-300">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-orange-700">
              Update Order Date
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="space-y-2">
            <p className="text-sm text-gray-600">Select a new date.</p>
            <Input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="border-orange-300 focus-visible:ring-orange-500"
            />
          </div>
          {error && (
            <p className="text-red-500">{error || "Something went wrong"}</p>
          )}
          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white"
              onClick={onSubmit}
            >
              {loading ? "Updating..." : "Update"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </td>
  );
}
