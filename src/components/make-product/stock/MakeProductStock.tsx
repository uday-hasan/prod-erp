"use client";

import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  useMakeProductStock,
  IMakeProductStock,
} from "@/hooks/make-products/useMakeProductStock";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import AddMakeProductStock from "./AddMakeProductStock";
import { useRouter } from "next/navigation";
import { CheckCircle, Plus, Printer, XCircle } from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import CustomInput from "@/components/shared/custom/CustomInput";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MATERIAL_STOCKS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import DateFilter from "@/components/shared/custom/DateFilter";
import { useSuppliers } from "@/hooks/inventory/useSuppliers";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { MenubarItem } from "@/components/ui/menubar";
import Link from "next/link";
import PrintMaterialStock from "@/components/report/PrintMaterialStock";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";
import { MATERIAL_SUB_TYPE } from "@/constant";

const StatusBadge = ({ isPaid }: { isPaid: boolean }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        isPaid
          ? "bg-green-100 text-green-800 border border-green-200"
          : "bg-orange-100 text-orange-800 border border-orange-200"
      }`}
    >
      {isPaid ? "PAID" : "DUE"}
    </span>
  );
};

function DuePaymentCell({
  stock,
  due,
  setMakeProductStock,
  refetch,
}: {
  stock: IMakeProductStock;
  due: number;
  setMakeProductStock: Dispatch<SetStateAction<IMakeProductStock[] | null>>;
  refetch: () => void;
}) {
  const { checkAccess } = useCheckPermission();
  const canUpdate = checkAccess("material-stock.update");
  const [open, setOpen] = useState(false);
  const [amountInput, setAmountInput] = useState(due);
  const [dateInput, setDateInput] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useSelector((state: RootState) => state.user);

  const onSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `${MATERIAL_STOCKS_API}/${stock.id}/due-payment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            paid_amount: Number(amountInput),
            date: dateInput,
          }),
        },
      );

      const result = await response.json();
      if (result.success) {
        setMakeProductStock((prev) =>
          (prev || []).map((s) =>
            s.id === stock.id
              ? {
                  ...s,
                  paid_amount: result.data.paid_amount,
                }
              : s,
          ),
        );
        Swal.fire({
          title: "Success",
          text: result.message || "Payment added successfully",
          icon: "success",
        });
        setOpen(false);
      } else {
        // setError(result.message || "Failed to process payment");
        Swal.fire({
          title: "Error",
          text: result.message || "Failed to process payment",
          icon: "error",
        });
        refetch();
      }
    } catch (error) {
      console.error(error);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const isPaid = due === 0;

  return (
    <td className="px-4 md:px-6 py-3 md:py-4">
      <div className="flex flex-col items-start gap-2">
        <div>
          <StatusBadge isPaid={isPaid} />
          {canUpdate && !stock.is_canceled && due > 0 && (
            <Button
              variant="primary"
              size="icon"
              className="h-5 w-5 text-white hover:bg-orange-50 ml-1 cursor-pointer"
              onClick={() => setOpen(true)}
            >
              <Plus />
            </Button>
          )}
        </div>

        {!isPaid && (
          <>
            <span className="text-sm font-semibold text-gray-900">
              {formatCurrency(String(due))}
            </span>
          </>
        )}
      </div>

      {/* Payment Dialog */}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="border-orange-300">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-orange-700">
              Pay Due Amount
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="space-y-4">
            <div>
              <CustomInput
                label="Amount"
                type="number"
                value={amountInput === 0 ? "" : amountInput.toString()}
                // max={Number(due)}
                onChange={(e) => {
                  // if (!isNaN(Number(e.target.value))) {
                  //   return;
                  // }
                  setAmountInput(
                    Number(Number(e.target.value) > due ? due : e.target.value),
                  );
                }}
                placeholder="Enter payment amount"
                // className="border-orange-300 focus-visible:ring-orange-500"
              />
            </div>

            <div>
              <CustomInput
                label="Payment Date"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="border-orange-300 focus-visible:ring-orange-500"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <AlertDialogFooter className="mt-4">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              disabled={loading || amountInput <= 0}
              className="bg-orange-600 hover:bg-orange-700 text-white"
              onClick={onSubmit}
            >
              {loading ? "Processing..." : "Submit Payment"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </td>
  );
}

const MakeProductStock: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const editStock = checkAccess("material-stock.update");
  const viewStock = checkAccess("material-stock.view");
  const listStocks = checkAccess("material-stock.list");
  const addStock = checkAccess("material-stock.create");
  const deleteStock = checkAccess("material-stock.delete");
  const approveStock = checkAccess("material-stock.approve");
  const supplierList = checkAccess("supplier.list");

  const { token } = useSelector((state: RootState) => state.user);
  const {
    data: makeProductStock,
    setData: setMakeProductStock,
    refetch,
    page,
    perPage,
    loading,
    total,
    setPage,
    filters,
    setFilters,
  } = useMakeProductStock({ hasPermission: listStocks });
  const {
    data: supplierData,
    filters: supplierFilters,
    setFilters: setSupplierFilters,
  } = useSuppliers({
    hasPermission: supplierList,
  });
  const router = useRouter();
  useEffect(() => {
    setSupplierFilters({
      ...supplierFilters,
      em: true,
    });
  }, []);

  const totalSum = (makeProductStock || [])
    ?.filter((item) => !!item.is_approved)
    ?.reduce((acc, item) => acc + Number(item.total_price || 0), 0);
  const availableSum = (makeProductStock || [])
    ?.filter((item) => !!item.is_approved)
    ?.reduce(
      (acc, item) =>
        acc + Number(item.unit_price) * Number(item.available_quantity),
      0,
    );
  const dueSum = (makeProductStock || [])
    ?.filter((item) => !!item.is_approved)
    ?.reduce((acc, item) => acc + Number(item.due_amount || 0), 0);
  const canceledSum = (makeProductStock || [])
    ?.filter((item) => !!item.is_canceled)
    ?.reduce((acc, item) => acc + Number(item.total_price || 0), 0);

  const [openPrintModal, setOpenPrintModal] = useState(false);

  return (
    <div className="w-full bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header */}
      <div className="mb-1">
        <h1 className="text-2xl font-semibold text-gray-900">
          Production Stock
        </h1>
        <p className="text-sm text-gray-600">
          Monitor work-in-progress and production stock levels.
        </p>
      </div>

      {/* Filters */}
      {(listStocks || addStock) && (
        <div className="my-6 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex gap-2 w-full">
              {/* Search */}
              {listStocks && (
                <div className="flex gap-2">
                  <div className=" flex items-end">
                    <CustomInput
                      className=""
                      value={filters.raw_material}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          raw_material: e.target.value,
                        }))
                      }
                      placeholder="Enter material name..."
                    />
                  </div>
                  <div className="flex items-end">
                    <CustomSelect
                      label="Select supplier"
                      className="py-5"
                      options={[
                        { label: "All", value: "-1" },
                        ...(supplierData || []).map((item) => ({
                          label: item.company_name + " - " + item.name,
                          value: item.id.toString(),
                        })),
                      ]}
                      value={filters.supplier_id}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, supplier_id: e }))
                      }
                    />
                  </div>
                  <div className="">
                    <CustomBasicSelect
                      placeholder="Select External Type"
                      label="Select External Type"
                      value={filters.sub_type || "-1"}
                      onChange={(value) => {
                        setFilters((prev) => ({
                          ...prev,
                          sub_type: value === "-1" ? "" : value,
                          type: "-1",
                        }));
                      }}
                      data={MATERIAL_SUB_TYPE}
                      className="py-5"
                    />
                  </div>
                  <div className=" flex items-end">
                    <DateFilter
                      filters={filters}
                      setFilters={setFilters}
                      mode="start-end"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {addStock && (
                <AddMakeProductStock
                  setMakeProductStock={setMakeProductStock}
                />
              )}
              {listStocks &&
                makeProductStock &&
                makeProductStock.length > 0 && (
                  <Button
                    onClick={() => setOpenPrintModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    Print Report
                  </Button>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
        {listStocks ? (
          <table className="min-w-full text-sm md:text-base">
            <thead>
              <tr className="bg-orange-600 text-white">
                <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold">
                  Material Details
                </th>
                <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold">
                  Unit Price
                </th>
                <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold">
                  Quantity
                </th>
                <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold">
                  Date
                </th>
                <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold">
                  Total
                </th>
                <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold">
                  Due
                </th>
                <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold">
                  Status
                </th>
                {(viewStock || editStock || deleteStock) && (
                  <th className="px-4 md:px-6 py-3 md:py-4 text-left uppercase tracking-wider font-bold whitespace-nowrap">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {loading || makeProductStock === null ? (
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
              ) : makeProductStock.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-gray-500 py-6">
                    No data
                  </td>
                </tr>
              ) : (
                makeProductStock.map((row) => {
                  const p = row;
                  const due = Number(p.total_price) - Number(p.paid_amount);
                  const importDate = new Date(p.imported_date);
                  const expireDate = new Date(p.expired_date);
                  const imported = importDate.toLocaleDateString("en-us", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  });
                  const expired = expireDate.toLocaleDateString("en-us", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  });

                  const isPending = !p.is_approved && !p.is_canceled;
                  const isApproved = p.is_approved && !p.is_canceled;
                  const currentStatus = isPending
                    ? "Pending"
                    : isApproved
                      ? "Approved"
                      : "Canceled";

                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-amber-50/50 transition-all"
                    >
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <p>
                          Raw Material:{" "}
                          <span className="font-bold text-orange-600">
                            {p.raw_material}
                          </span>
                        </p>
                        <p>
                          Supplier:{" "}
                          <span className="font-bold text-orange-600">
                            {(p.supplier_info.company_name || "N/A") +
                              " - " +
                              p.supplier}
                          </span>
                        </p>
                        <p>
                          Batch:{" "}
                          <span className="font-extrabold text-orange-600 ">
                            {p.batch_no}
                          </span>
                        </p>
                        <p>
                          Measure Unit:{" "}
                          <span className="font-bold text-orange-600">
                            {p.measurement_unit}
                          </span>
                        </p>
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        {formatCurrency(String(p.unit_price))}
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4">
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
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <div className="flex flex-col leading-tight">
                          <p>
                            Imported:{" "}
                            <span className="font-bold text-orange-600">
                              {imported}
                            </span>
                          </p>
                          {/* <p>
                            Expired:{" "}
                            <span className="text-orange-600 font-bold">
                              {expired}
                            </span>
                          </p> */}
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <div className="space-y-1. 5">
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
                              {formatCurrency(p.total_price)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <DuePaymentCell
                        stock={row}
                        due={due}
                        setMakeProductStock={setMakeProductStock}
                        refetch={refetch}
                      />
                      <td className="px-6 py-4">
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
                      </td>
                      {(viewStock || editStock) && (
                        <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                          <div className="flex justify-end">
                            {approveStock && isPending && (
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
                                        `${MATERIAL_STOCKS_API}/${p.id}/approve`,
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
                                        setMakeProductStock(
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
                                      refetch();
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
                                  {/* <div className="w-8 h-8 rounded-md bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors">
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                </div> */}
                                  {/* <span className="text-sm font-medium text-gray-700 group-hover:text-green-600"> */}
                                  Approve
                                  {/* </span> */}
                                </div>
                              </Button>
                            )}
                            <CustomActionDropdown
                              canView={viewStock}
                              canEdit={editStock}
                              handleView={() =>
                                router.push(`/make-product/stock/${row.id}`)
                              }
                              handleEdit={() =>
                                router.push(`/make-product/stock/${row.id}`)
                              }
                              children={[
                                <>
                                  {approveStock && isPending && (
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
                                              `${MATERIAL_STOCKS_API}/${p.id}/cancel`,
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
                                              setMakeProductStock(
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
                                              refetch();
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
                                            refetch();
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
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>

            {/* Footer Summary */}
            {!loading && makeProductStock && makeProductStock.length > 0 && (
              <tfoot>
                <tr className="bg-orange-600 text-white font-bold">
                  <td
                    colSpan={4}
                    className="px-4 md:px-6 py-3 md:py-4 text-right uppercase tracking-wider"
                  >
                    Total Summary
                  </td>
                  <td className="px-4 md:px-6 py-3 md:py-4">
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
                  </td>
                  <td className="px-4 md:px-6 py-3 md:py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-white/80">
                        Due:
                      </span>
                      <span className="text-base font-bold text-white">
                        {formatCurrency(String(dueSum))}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-3 md:py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-white/80">
                        Canceled:
                      </span>
                      <span className="text-base font-bold text-white">
                        {formatCurrency(String(canceledSum))}
                      </span>
                    </div>
                  </td>
                  {(viewStock || editStock || deleteStock) && (
                    <td className="px-4 md:px-6 py-3 md:py-4" />
                  )}
                </tr>
              </tfoot>
            )}
          </table>
        ) : (
          <Unauthorized requiredPermission="material-stock.list" />
        )}
      </div>

      {/* Pagination */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />

      {/* Print Modal */}
      <PrintMaterialStock
        open={openPrintModal}
        onClose={() => setOpenPrintModal(false)}
        stocks={
          Array.from({ length: 25 }).flatMap(() => makeProductStock) || []
        }
        dateRange={
          filters.start_date && filters.end_date
            ? `${filters.start_date} to ${filters.end_date}`
            : "All Time"
        }
        reportTitle="Production Material Stock Report"
        firstPageQuantity={15}
        otherPageQuantity={20}
      />
    </div>
  );
};

export default MakeProductStock;
