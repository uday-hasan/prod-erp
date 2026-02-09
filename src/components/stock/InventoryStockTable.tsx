"use client";

import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import AddStock from "./AddStock";
import { useRouter } from "next/navigation";
import CustomPagination from "../shared/custom/CustomPagination";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { useStokes } from "@/hooks/inventory/useStokes";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import CustomActionDropdown from "../shared/custom/CustomActionDropdown";
import { toUIDate } from "@/lib/utils";
import CustomInput from "../shared/custom/CustomInput";
import { MenubarItem } from "../ui/menubar";
import { CheckCircle, PenSquare, Printer, XCircle } from "lucide-react";
import Swal from "sweetalert2";
import { STOCKS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Link from "next/link";
import { Button } from "../ui/button";
import PrintInventoryStock from "../report/PrintInventoryStock";

const InventoryStockTable = () => {
  const { checkAccess } = useCheckPermission();
  const editstock = checkAccess("stock.update");
  const viewstock = checkAccess("stock.view");
  const liststocks = checkAccess("stock.list");
  const addstock = checkAccess("stock.create");
  const deletestock = checkAccess("stock.delete");
  const approvestock = checkAccess("stock.approve");
  const {
    data: stokes,
    setData: setStokes,
    page,
    setPage,
    total: stockTotal,
    perPage,
    refetch,
    filters,
    setFilters,
    loading,
  } = useStokes({ hasPermission: liststocks });

  const { token } = useSelector((state: RootState) => state.user);

  const totalPages = Math.max(1, Math.ceil(stockTotal / perPage));

  React.useEffect(() => {
    setPage((p) => Math.min(p, totalPages));
  }, [totalPages]);

  // if (stokes === null) {
  //   return;
  // }

  const totalSum = (stokes || [])
    ?.filter((item) => !!item.is_approved)
    // ?.filter((item) => !!item.is_approved && item.source_type === "purchase")
    ?.reduce((acc, item) => acc + Number(item.total_price || 0), 0);
  const availableSum = (stokes || [])
    ?.filter((item) => !!item.is_approved)
    // ?.filter((item) => !!item.is_approved && item.source_type === "purchase")
    ?.reduce(
      (acc, item) =>
        acc + Number(item.unit_price) * Number(item.available_quantity),
      0,
    );
  const dueSum = (stokes || [])
    ?.filter((item) => !!item.is_approved && item.source_type === "purchase")
    ?.reduce((acc, item) => acc + Number(item.due_amount || 0), 0);
  const canceledSum = (stokes || [])
    ?.filter((item) => !!item.is_canceled)
    ?.reduce((acc, item) => acc + Number(item.total_price || 0), 0);
  const router = useRouter();
  const handleView = (id: number) => router.push(`/inventory/stock/${id}`);
  const handleEdit = (id: number) => router.push(`/inventory/stock/${id}`);

  const [openPrintModal, setOpenPrintModal] = useState(false);

  return (
    <div className=" bg-amber-50/30 p-3 md:p-6 rounded-2xl  border border-orange-100">
      {/* Header Section with Filters (match SalesHistory) */}
      {(liststocks || addstock) && (
        <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {liststocks && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <CustomInput
                    label="Search Product"
                    placeholder="Enter product name..."
                    value={filters.name}
                    onChange={(e) =>
                      setFilters({ ...filters, name: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {addstock && (
              <div className="flex items-center gap-3">
                <AddStock setStokes={setStokes} />
              </div>
            )}
            {liststocks && stokes && stokes.length > 0 && (
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => setOpenPrintModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Print Report
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
        {liststocks ? (
          <Table>
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Product
                </TableHead>
                {/* <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Supplier
                </TableHead> */}
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Unit Price
                </TableHead>
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Quantity
                </TableHead>
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Stock Type
                </TableHead>
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Date
                </TableHead>
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Total
                </TableHead>
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Due
                </TableHead>
                <TableHead className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Status
                </TableHead>
                {(editstock || viewstock || deletestock) && (
                  <TableHead className="px-6 py-4 text-center text-sm font-bold uppercase tracking-wider">
                    Action
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-orange-100">
              {loading || stokes === null ? (
                <tr>
                  <td colSpan={10} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <svg
                        className="h-16 w-16 text-orange-300 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
                        />
                      </svg>
                      <p className="text-xl font-semibold text-orange-600">
                        Loading...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : stokes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <svg
                        className="h-16 w-16 text-orange-300 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
                        />
                      </svg>
                      <p className="text-xl font-semibold text-orange-600">
                        No data found
                      </p>
                      <p className="text-sm text-orange-500 mt-1">
                        Try adjusting your search filters
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                stokes?.map((row, index) => {
                  const p = row;
                  const due = p.total_price - p.paid_amount;
                  const isEven = index % 2 === 0;
                  const isPending = !p.is_approved && !p.is_canceled;
                  const isApproved = p.is_approved && !p.is_canceled;
                  const currentStatus = isPending
                    ? "Pending"
                    : isApproved
                      ? "Approved"
                      : "Canceled";
                  return (
                    <TableRow
                      key={row.id}
                      className={`transition-all hover:bg-amber-50/50 ${
                        isEven ? "bg-orange-25/30" : "bg-white"
                      }`}
                    >
                      <TableCell className="px-6 py-4">
                        <p>
                          Product:{" "}
                          {p.product && p.product.name
                            ? p.product.name
                            : p.product_id}
                        </p>
                        <p>{row.batch_no}</p>
                      </TableCell>
                      {/* <TableCell className="px-6 py-4"> */}
                      {/* {p.product && p.supplier && p.supplier.name
                        ? p.supplier.name
                        : p.supplier_id} */}
                      {/* {p?.supplier?.name || "N/A"} */}
                      {/* </TableCell> */}
                      <TableCell className="px-6 py-4">
                        {formatCurrency(String(p.unit_price))}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <p>
                          Avl.{" "}
                          <span className="font-bold text-orange-600">
                            {p.available_quantity}
                          </span>
                        </p>
                        <p>
                          Imp.{" "}
                          <span className="font-bold text-orange-600">
                            {p.imported_quantity}
                          </span>
                        </p>
                      </TableCell>
                      <TableCell className="px-6 py-4 capitalize">
                        {p.source_type}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        {toUIDate(p.imported_date ?? p.created_at)}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 font-medium">
                              Current:{" "}
                            </span>
                            <span className="text-sm font-bold text-blue-600">
                              {formatCurrency(
                                (
                                  p.available_quantity * Number(p.unit_price)
                                ).toString(),
                              )}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 font-medium">
                              Initial:{" "}
                            </span>
                            <span className="text-sm font-bold text-orange-600">
                              {formatCurrency(String(p.total_price))}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        {Number(p.due_amount) === 0 ? (
                          <span className="inline-flex items-center rounded-full bg-green-400 px-3 py-1 text-sm font-bold text-white shadow-lg">
                            Paid
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-orange-500 px-3 py-1 text-sm font-bold text-white shadow-lg">
                            Due: {formatCurrency(String(p.due_amount))}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        {!p.is_approved && !p.is_canceled ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="inline-flex items-center rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                              Pending
                            </span>
                          </div>
                        ) : p.is_approved && !p.is_canceled ? (
                          <div className="flex flex-col gap-1">
                            <span className="inline-flex w-fit items-center rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                              Approved
                            </span>
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                              <span>by:</span>
                              {p.approved_by?.name ? (
                                <Link
                                  href={`/human-resource/staffs/${p.approved_by?.id}`}
                                  className="font-medium text-green-700 hover:text-green-900 hover:underline transition-colors"
                                >
                                  {p.approved_by.name}
                                </Link>
                              ) : (
                                <span className="text-gray-400">N/A</span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <span className="inline-flex w-fit items-center rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
                              Canceled
                            </span>
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                              <span>by:</span>
                              {p.canceled_by?.name ? (
                                <Link
                                  href={`/human-resource/staffs/${p.canceled_by?.id}`}
                                  className="font-medium text-red-700 hover:text-red-900 hover:underline transition-colors"
                                >
                                  {p.canceled_by.name}
                                </Link>
                              ) : (
                                <span className="text-gray-400">N/A</span>
                              )}
                            </div>
                          </div>
                        )}
                      </TableCell>
                      {(editstock || viewstock) && (
                        <TableCell className="px-6 py-4 text-center">
                          <div className="flex justify-end">
                            {approvestock && isPending && (
                              <Button
                                variant={"primary"}
                                onClick={() => {
                                  Swal.fire({
                                    title:
                                      "Are you sure to approve this stock?",
                                    text: "Are you sure to approve this stock?",
                                    icon: "warning",
                                    showCancelButton: true,
                                    confirmButtonColor: "#EF4444",
                                    confirmButtonText: "Yes, approve it!",
                                    cancelButtonText: "Cancel",
                                  }).then(async (result) => {
                                    if (!result.isConfirmed) return;

                                    try {
                                      const res = await fetch(
                                        `${STOCKS_API}/${p.id}/approve`,
                                        {
                                          method: "POST",
                                          headers: {
                                            "Content-Type": "application/json",
                                            Accept: "application/json",
                                            Authorization: `Bearer ${token}`,
                                          },
                                        },
                                      );

                                      const json = await res.json();

                                      if (json.success) {
                                        setStokes(
                                          (prev) =>
                                            prev?.map((item: any) =>
                                              item.id === p.id
                                                ? json.data
                                                : item,
                                            ) || [],
                                        );
                                        Swal.fire(
                                          "Approved!",
                                          json.message ||
                                            "Stock has been approved.",
                                          "success",
                                        );
                                      } else {
                                        refetch();
                                        Swal.fire(
                                          "Error",
                                          json.message ||
                                            "Failed to approve stock",
                                          "error",
                                        );
                                      }
                                      window.dispatchEvent(
                                        new Event("refresh-sidebar-counts"),
                                      );
                                    } catch (err) {
                                      console.error("Delete error:", err);
                                      Swal.fire(
                                        "Error",
                                        "Something went wrong.",
                                        "error",
                                      );
                                    }
                                  });
                                }}
                                className="cursor-pointer hover:bg-green-50 focus:bg-green-50 transition-colors group"
                              >
                                <div className="flex items-center gap-3 w-full py-1">
                                  Approve
                                </div>
                              </Button>
                            )}
                            <CustomActionDropdown
                              // canDelete={deletestock}
                              canEdit={editstock}
                              canView={viewstock}
                              // handleDelete={() => handleDelete(row.id)}
                              handleEdit={() => handleEdit(row.id)}
                              handleView={() => handleView(row.id)}
                              children={[
                                <>
                                  {approvestock && isPending && (
                                    <MenubarItem
                                      onClick={() => {
                                        Swal.fire({
                                          title:
                                            "Are you sure to cancel this stock?",
                                          text: "Are you sure to cancel this stock?",
                                          icon: "warning",
                                          showCancelButton: true,
                                          confirmButtonColor: "#EF4444",
                                          confirmButtonText: "Yes, cancel it!",
                                          cancelButtonText: "Close",
                                        }).then(async (result) => {
                                          if (!result.isConfirmed) return;

                                          try {
                                            const res = await fetch(
                                              `${STOCKS_API}/${p.id}/cancel`,
                                              {
                                                method: "POST",
                                                headers: {
                                                  "Content-Type":
                                                    "application/json",
                                                  Accept: "application/json",
                                                  Authorization: `Bearer ${token}`,
                                                },
                                              },
                                            );

                                            const json = await res.json();

                                            if (json.success) {
                                              setStokes(
                                                (prev) =>
                                                  prev?.map((item: any) =>
                                                    item.id === p.id
                                                      ? json.data
                                                      : item,
                                                  ) || [],
                                              );
                                              Swal.fire(
                                                "Canceled!",
                                                json.message ||
                                                  "Stock has been Canceled.",
                                                "success",
                                              );
                                            } else {
                                              Swal.fire(
                                                "Error",
                                                json.message ||
                                                  "Failed to cancel stock",
                                                "error",
                                              );
                                            }
                                            window.dispatchEvent(
                                              new Event(
                                                "refresh-sidebar-counts",
                                              ),
                                            );
                                          } catch (err) {
                                            console.error("Cancel error:", err);
                                            Swal.fire(
                                              "Error",
                                              "Something went wrong.",
                                              "error",
                                            );
                                          }
                                        });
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
                                  )}
                                </>,
                              ]}
                            />
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
            <TableBody>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableCell
                  colSpan={4}
                  className="px-6 py-4 text-right text-sm font-bold uppercase tracking-wider"
                >
                  Total Summary
                </TableCell>
                <TableCell className="px-6 py-4" />
                <TableCell className="px-6 py-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-white/80">
                        Current:
                      </span>
                      <span className="text-base font-bold text-white">
                        {formatCurrency(String(availableSum))}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-white/80">
                        Initial:
                      </span>
                      <span className="text-base font-bold text-white">
                        {formatCurrency(String(totalSum))}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white/80">
                      Due:
                    </span>
                    <span className="text-base font-bold text-white">
                      {formatCurrency(String(dueSum))}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white/80">
                      Canceled:
                    </span>
                    <span className="text-base font-bold text-white">
                      {formatCurrency(String(canceledSum))}
                    </span>
                  </div>
                </TableCell>
                {(editstock || viewstock || deletestock) && (
                  <TableCell className="px-6 py-4" />
                )}
              </TableRow>
            </TableBody>
          </Table>
        ) : (
          <Unauthorized requiredPermission="stock.list" />
        )}
      </div>

      {/* Pagination styled like SalesHistory */}
      {/* Pagination styled like SalesHistory with dynamic sliding window */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(stockTotal / perPage)}
        totalData={stockTotal}
      />

      {/* Print Modal */}
      <PrintInventoryStock
        open={openPrintModal}
        onClose={() => setOpenPrintModal(false)}
        stocks={Array.from({ length: 1 }).flatMap(() => stokes || []) || []}
        dateRange={"All Time"}
        reportTitle="Inventory Stock Report"
        firstPageQuantity={15}
        otherPageQuantity={18}
      />
    </div>
  );
};

export default InventoryStockTable;
