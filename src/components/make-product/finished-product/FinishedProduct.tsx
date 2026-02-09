"use client";

import React, { useState, Dispatch, SetStateAction } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { Button } from "@/components/ui/button";
import {
  Eye,
  Package,
  Calendar,
  User,
  Ruler,
  Menu,
  ListRestart,
  Plus,
  Undo,
} from "lucide-react";
import Link from "next/link";
import {
  ProductManufacture,
  useProductManufacture,
} from "@/hooks/make-products/useProductManufacture";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { Switch } from "@/components/ui/switch";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { toast } from "sonner";
import { PRODUCT_MANUFACTURE_API } from "@/api/api";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { formatCurrency } from "@/lib/fotmatCurrency";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import DateFilter from "@/components/shared/custom/DateFilter";
import CustomInput from "@/components/shared/custom/CustomInput";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return { date, time };
};

const FinishedProduct: React.FC = () => {
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const editFinishedProduct = checkAccess("product-manufacture.update");
  const viewFinishedProduct = checkAccess("product-manufacture.view");
  const listFinishedProduct = checkAccess("product-manufacture.list");
  const addFinishedProduct = checkAccess("product-manufacture.create");
  const adjustStock = checkAccess("product-manufacture.approve");
  const {
    page,
    perPage,
    data: productManufacture,
    setData: setProductManufacture,
    setPage,
    total,
    refetch,
    loading,
    filters,
    setFilters,
  } = useProductManufacture({ hasPermission: listFinishedProduct });

  return (
    <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Finished Products
        </h1>
        <p className="text-sm text-gray-600">
          Track finished products, stock, and supplier details.
        </p>
      </div>

      {/* Filters & Actions */}
      {listFinishedProduct && (
        <div className="mb-4 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          {/* Search */}
          <div className="flex items-center gap-3 w-full lg:w-1/3">
            <CustomInput
              placeholder="Search product..."
              value={filters.product_name}
              onChange={(e) => {
                setFilters((prev) => ({
                  ...prev,
                  product_name: e.target.value,
                }));
                setPage(1);
              }}
            />
          </div>

          {/* Date Range */}
          <div className="flex items-center gap-3 w-full">
            <DateFilter
              filters={filters}
              setFilters={setFilters}
              mode="start-end"
            />
            {/* Date From */}
            {/* <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 font-medium mb-1">
                Date From
              </label>
              <Input
                type="date"
                value={
                  filters.start_date ||
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                    .toISOString()
                    .split("T")[0]
                }
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, start_date: e.target.value }))
                }
              />
            </div> */}

            {/* Date To */}
            {/* <div className="flex flex-col w-full">
              <label className="text-xs text-gray-600 font-medium mb-1">
                Date To
              </label>
              <Input
                type="date"
                value={
                  filters.end_date || new Date().toISOString().split("T")[0]
                }
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, end_date: e.target.value }))
                }
              />
            </div> */}
          </div>

          <div>
            <CustomBasicSelect
              data={[
                {
                  label: "All",
                  value: "all",
                },
                {
                  label: "Pending",
                  value: "pending",
                },
                {
                  label: "Completed",
                  value: "completed",
                },
                {
                  label: "Canceled",
                  value: "canceled",
                },
              ]}
              onChange={(e) => {
                if (e === "all") {
                  setFilters((prev) => ({ ...prev, status: "" }));
                } else {
                  setFilters((prev) => ({ ...prev, status: e }));
                }
              }}
              value={filters.status}
              label="Status"
            />
          </div>

          {/* Create Button */}
          {addFinishedProduct && (
            <div className="flex items-center gap-2">
              <Button variant="primary" asChild>
                <Link href={"/make-product/finished-product/create"}>
                  <Plus className="h-4 w-4" />
                  Create
                </Link>
              </Button>
            </div>
          )}
        </div>
      )}

      {/* {(addFinishedProduct || listFinishedProduct) && (
        <div className="mb-4 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          {listFinishedProduct && (
            <div className="flex items-center gap-3 w-full lg:w-1/2">
              <Input
                placeholder="Search product..."
                value={filters.name}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, name: e.target.value }));
                  setPage(1);
                }}
              />
            </div>
          )}
          {addFinishedProduct && (
            <div className="flex items-center gap-2">
              <Button variant="primary" asChild>
                <Link href={"/make-product/finished-product/create"}>
                  <Plus className="h-4 w-4" />
                  Create
                </Link>
              </Button>
            </div>
          )}
        </div>
      )} */}

      {/* Table */}
      {listFinishedProduct ? (
        <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
          <Table>
            <TableHeader>
              <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                <TableHead className="px-6 py-4 text-sm font-bold uppercase tracking-wider">
                  Product
                </TableHead>
                <TableHead className="px-6 py-4 text-sm font-bold uppercase tracking-wider">
                  Material Details
                </TableHead>
                <TableHead className="px-6 py-4 text-sm font-bold uppercase tracking-wider">
                  Production Cost
                </TableHead>
                <TableHead className="px-6 py-4 text-sm font-bold uppercase tracking-wider">
                  Batch
                </TableHead>
                <TableHead className="px-6 py-4 text-sm font-bold uppercase tracking-wider text-right">
                  Status
                </TableHead>
                <TableHead className="px-6 py-4 text-center text-sm font-bold uppercase tracking-wider">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || productManufacture === null ? (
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
              ) : productManufacture.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-12 text-gray-500"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <Package className="h-12 w-12 text-gray-300" />
                      <p className="text-lg font-medium">No products found</p>
                      <p className="text-sm text-gray-400">
                        Start by creating your first product
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                productManufacture.map((item, idx) => {
                  const dt = formatDateTime(item.produced_at);
                  return (
                    <TableRow
                      key={item.id}
                      className="group transition-all duration-200 hover:bg-gradient-to-r hover:from-amber-50/50 hover:to-orange-50/30 border-b border-gray-100 hover:border-orange-200"
                    >
                      <TableCell className="px-6 py-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-orange-600" />
                            <span className="font-semibold text-gray-900">
                              {item?.product?.name || "N/A"}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                              <span className="text-gray-500">Quantity:</span>
                              <span className="font-medium text-gray-700">
                                {item.produce_quantity}
                              </span>
                            </div>
                            {/* <div className="flex items-center gap-2 text-gray-600">
                              <User className="h-3 w-3 text-gray-400" />
                              <span className="text-gray-500">Supplier:</span>
                              <span className="font-medium text-gray-700">
                                {item?.supplier?.name || "N/A"}
                              </span>
                            </div> */}
                            <div className="flex items-center gap-2 text-gray-600">
                              <Ruler className="h-3 w-3 text-gray-400" />
                              <span className="text-gray-500">Unit:</span>
                              <span className="font-medium text-gray-700">
                                {item?.measurementUnit?.name || "N/A"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar className="h-3 w-3 text-gray-400" />
                              <span className="text-gray-500">Produced:</span>
                              <span className="font-medium text-gray-700">
                                {dt.date}
                              </span>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-6 text-center">
                        <div className="space-y-2">
                          <ShowManufactureDetails row={item} />
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-6">
                        <div className="">
                          <span className="text-lg font-bold text-gray-900">
                            {formatCurrency(item.production_cost)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-6">
                        <div className="bg-gray-100 rounded-lg px-3 py-2 text-center">
                          <span className="font-mono text-sm font-medium text-gray-700">
                            {item.batch_no}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-6 text-right">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            item.status === "completed"
                              ? "bg-green-100 text-green-800"
                              : item.status === "in-progress"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full mr-2 ${
                              item.status === "completed"
                                ? "bg-green-500"
                                : item.status === "in-progress"
                                  ? "bg-yellow-500"
                                  : "bg-gray-500"
                            }`}
                          ></div>
                          {item.status}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-6">
                        {((item.status === "pending" && adjustStock) ||
                          viewFinishedProduct ||
                          (item.status === "pending" &&
                            editFinishedProduct)) && (
                          <DropDownMenuAction
                            adjustStock={adjustStock}
                            id={item.id}
                            row={item}
                            setRows={setProductManufacture}
                            viewFinishedProduct={viewFinishedProduct}
                            cancelFinishedProduct={editFinishedProduct}
                            refetch={refetch}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
            {productManufacture && productManufacture.length > 0 && (
              <tfoot>
                <TableRow className="bg-white hover:bg-white">
                  <TableCell colSpan={6} className="px-6 py-6">
                    <div className="space-y-2 max-w-md ml-auto">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-700">
                          Total Completed Cost:
                        </span>
                        <span className="font-bold text-green-700">
                          {formatCurrency(
                            productManufacture
                              ?.filter((item) => item.status === "completed")
                              ?.reduce(
                                (sum, item) =>
                                  sum + Number(item.production_cost || 0),
                                0,
                              ),
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-gray-700">
                          Total Pending Cost:
                        </span>
                        <span className="font-bold text-yellow-700">
                          {formatCurrency(
                            productManufacture
                              ?.filter((item) => item.status === "pending")
                              ?.reduce(
                                (sum, item) =>
                                  sum + Number(item.production_cost || 0),
                                0,
                              ),
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-gray-300">
                        <span className="font-bold text-gray-900">
                          Total Product Cost:
                        </span>
                        <span className="text-xl font-bold text-orange-700">
                          {formatCurrency(
                            productManufacture
                              ?.filter((item) => item.status === "completed")
                              ?.reduce(
                                (sum, item) =>
                                  sum + Number(item.production_cost || 0),
                                0,
                              ) +
                              productManufacture
                                ?.filter((item) => item.status === "pending")
                                ?.reduce(
                                  (sum, item) =>
                                    sum + Number(item.production_cost || 0),
                                  0,
                                ),
                          )}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              </tfoot>
            )}
          </Table>
        </div>
      ) : (
        <Unauthorized requiredPermission="product-manufacture.list" />
      )}

      {/* Pagination */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />
    </div>
  );
};

export default FinishedProduct;

const DropDownMenuAction = ({
  id,
  row,
  setRows,
  adjustStock,
  viewFinishedProduct,
  cancelFinishedProduct,
  refetch,
}: {
  id: number;
  row: ProductManufacture;
  setRows: Dispatch<SetStateAction<ProductManufacture[] | null>>;
  adjustStock: boolean;
  viewFinishedProduct: boolean;
  cancelFinishedProduct: boolean;
  refetch?: () => void;
}) => {
  const router = useRouter();
  const { token } = useSelector((state: RootState) => state.user);
  return (
    <Menubar className="bg-orange-600 w-fit">
      <MenubarMenu>
        <MenubarTrigger asChild>
          <Button
            variant="outline"
            className="bg-transparent border-none text-white hover:bg-transparent"
          >
            <Menu />
          </Button>
        </MenubarTrigger>
        <MenubarContent className="w-fit bg-white" align="end">
          {viewFinishedProduct && (
            <MenubarItem
              onClick={() =>
                router.push(`/make-product/finished-product/${id}`)
              }
            >
              <button className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition">
                <Eye className="h-4 w-4" />
              </button>
              <span>View</span>
            </MenubarItem>
          )}
          {row.status === "pending" && (
            <MenubarItem
              onClick={() =>
                Swal.fire({
                  title: "Are you sure to cancel this?",
                  icon: "warning",
                  showCancelButton: true,
                  confirmButtonColor: "#3085d6",
                  cancelButtonColor: "#d33",
                  confirmButtonText: "Yes, cancel it!",
                  preConfirm: async () => {
                    const res = await fetch(
                      `${PRODUCT_MANUFACTURE_API}/cancel/${id}`,
                      {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                      },
                    );
                    const result = await res.json();
                    if (result.success) {
                      setRows((prev) =>
                        (prev || []).map((item) =>
                          item.id === id
                            ? { ...item, status: "cancelled" }
                            : item,
                        ),
                      );
                      Swal.fire({
                        title:
                          result.message ||
                          "Product manufacture cancelled successfully",
                        icon: "success",
                        confirmButtonText: "OK",
                      });
                      // handleDelete(id);
                    } else {
                      if (refetch) {
                        refetch();
                      }
                      Swal.fire({
                        title:
                          result.message ||
                          "Product manufacture cancelled successfully",
                        icon: "error",
                        confirmButtonText: "OK",
                      });
                    }
                    window.dispatchEvent(new Event("refresh-sidebar-counts"));
                  },
                })
              }
            >
              <button className="rounded-full p-2 bg-orange-100 text-orange-600 hover:bg-orange-200 transition">
                <Undo className="h-4 w-4" />
              </button>
              <span>Cancel</span>
            </MenubarItem>
          )}
          {row.status === "pending" && adjustStock && (
            <MenubarItem
              onClick={() => {
                Swal.fire({
                  title: "Are you sure to update the stock?",
                  icon: "warning",
                  showCancelButton: true,
                  confirmButtonColor: "#3085d6",
                  cancelButtonColor: "#d33",
                  confirmButtonText: "Yes, update stock!",
                }).then(async (result) => {
                  if (result.isConfirmed) {
                    const res = await fetch(
                      `${PRODUCT_MANUFACTURE_API}/${row.id}/adjust-stock`,
                      {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                      },
                    );
                    const result = await res.json();
                    if (result.success) {
                      setRows((prev) =>
                        (prev || []).map((item) =>
                          item.id === id
                            ? { ...item, status: "completed" }
                            : item,
                        ),
                      );
                      Swal.fire({
                        title:
                          result.message ||
                          "Product manufacture stock updated successfully",
                        text: "Your product stock has been updated.",
                        icon: "success",
                      });
                    } else {
                      if (refetch) {
                        refetch();
                      }
                      Swal.fire({
                        text:
                          result.message ||
                          "Product manufacture stock updated not successfully",
                        title: "Your product stock has not been updated.",
                        icon: "error",
                      });
                    }
                    window.dispatchEvent(new Event("refresh-sidebar-counts"));
                  }
                });
              }}
            >
              <button className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition">
                <ListRestart className="h-4 w-4" />
              </button>
              <span>Stock Update</span>
            </MenubarItem>
          )}
          {/* {row.status === "pending" && (
            <MenubarItem
              onClick={() =>
                router.push("/make-product/finished-product/edit/" + id)
              }
            >
              <button className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition">
                <ListRestart className="h-4 w-4" />
              </button>
              <span>Single Refund</span>
            </MenubarItem>
          )} */}
          {/* {row.status === "pending" && (
            <MenubarItem onClick={() => handleDelete(id)}>
              <button className="rounded-full p-2 bg-blue-100 text-blue-600 hover:bg-blue-200 transition">
                <Undo2 className="h-4 w-4" />
              </button>
              <span>Return</span>
            </MenubarItem>
          )} */}
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
};
const UpdateProductStatus = ({ row }: { row: ProductManufacture }) => {
  const token = useSelector((state: RootState) => state.user.token);
  const [checked, setChecked] = useState(
    row.status === "active" ? true : false,
  );
  return (
    <div className="flex items-center space-x-2">
      <Switch
        id="status"
        checked={checked}
        onCheckedChange={async (checked) => {
          try {
            const res = await fetch(`${PRODUCT_MANUFACTURE_API}/${row.id}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              // body: JSON.stringify({
              //   name: row.name,
              //   product_type: row.product_type,
              //   status: checked ? "active" : "inactive",
              // }),
            });
            const json = await res.json();
            if (json.success) {
              toast(`Status ${checked ? "active" : "inactive"}`, {
                position: "top-right",
                duration: 2500,
                style: {
                  background: "#FFF7ED", // light orange bg
                  color: "#C2410C", // deep orange text
                  border: "1px solid #FDBA74", // orange-300 border
                  fontWeight: "600",
                },
              });
              setChecked(checked);
            } else {
              toast("Something went wrong!", {
                position: "top-right",
                duration: 3000,
                style: {
                  background: "#FEF2F2", // very light red-orange bg
                  color: "#B91C1C", // dark red-orange text
                  border: "1px solid #FCA5A5", // orange-red border
                  fontWeight: "600",
                },
              });
            }
          } catch (error) {
            console.error("Error updating product status:", error);
          }
        }}
        className="data-[state=checked]:bg-orange-500 data-[state=unchecked]:bg-gray-300"
      />
    </div>
  );
};

const ShowManufactureDetails = ({ row }: { row: ProductManufacture }) => {
  return (
    <AlertDialog>
      {/* Trigger: styled orange button */}
      <AlertDialogTrigger asChild>
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 hover:bg-orange-100 hover:border-orange-300 transition-all duration-200">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-orange-700">
                {row.manufacture_detail.length} Items
              </span>
            </div>
          </div>
          <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 text-sm font-medium group-hover:scale-105">
            View Details
          </button>
        </div>
      </AlertDialogTrigger>

      {/* Dialog content: orange themed modal */}
      <AlertDialogContent className="!max-w-4xl border-4 bg-gradient-to-br from-orange-50 to-amber-50  border-blue-200">
        <AlertDialogHeader className="border-b border-orange-200 pb-4">
          <AlertDialogTitle className="text-xl font-bold text-orange-900 flex items-center gap-2">
            <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">M</span>
            </div>
            Manufacturing Details
          </AlertDialogTitle>
          <AlertDialogDescription className="text-orange-700/80">
            Complete breakdown of raw materials used in production
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="py-6 max-h-96 overflow-y-auto">
          <div className="grid gap-4">
            {row.manufacture_detail.map((detail, index) => {
              return (
                <div
                  key={index}
                  className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border-2 border-orange-100 hover:border-orange-300 hover:shadow-lg transition-all duration-200 group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-orange-400 to-orange-500 rounded-lg flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            {detail.raw_material.name.charAt(0)}
                          </span>
                        </div>
                        <h3 className="font-bold text-orange-900 text-base group-hover:text-orange-800">
                          {detail.raw_material.name}(
                          {detail.raw_material.type === "external"
                            ? "External Material"
                            : "Raw Material"}
                          )
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow">
                          <div className="text-xs font-medium text-blue-600 mb-1">
                            QUANTITY
                          </div>
                          <div className="text-lg font-bold text-blue-800">
                            {detail.consumed_quantity}
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow">
                          <div className="text-xs font-medium text-green-600 mb-1">
                            UNIT PRICE
                          </div>
                          <div className="text-lg font-bold text-green-800">
                            {formatCurrency(detail.material_stock.unit_price)}
                          </div>
                        </div>

                        <div className="bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow">
                          <div className="text-xs font-medium text-purple-600 mb-1">
                            TYPE
                          </div>
                          <div className="text-sm font-bold text-purple-800 capitalize">
                            {detail.raw_material.type}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 p-2 bg-orange-50 border border-orange-200 rounded-lg">
                        <div className="text-xs text-orange-600 mb-1">
                          TOTAL COST
                        </div>
                        <div className="text-lg font-bold text-orange-800">
                          {formatCurrency(
                            Number(detail.material_stock.unit_price) *
                              Number(detail.consumed_quantity),
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary card */}
          <div className="mt-6 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="text-orange-100 text-sm font-medium">
                  TOTAL MATERIALS
                </div>
                <div className="text-2xl font-bold">
                  {row.manufacture_detail.length}
                </div>
              </div>
              <div>
                <div className="text-orange-100 text-sm font-medium">
                  RAW MATERIAL
                </div>
                <div className="text-2xl font-bold">
                  {row.manufacture_detail
                    .filter((detail) => detail.raw_material.type === "material")
                    .reduce(
                      (sum, detail) => sum + Number(detail.consumed_quantity),
                      0,
                    )
                    .toFixed(2)}{" "}
                  L
                </div>
              </div>
              <div>
                <div className="text-orange-100 text-sm font-medium">
                  EXTERNAL MATERIAL
                </div>
                <div className="text-2xl font-bold">
                  {row.manufacture_detail
                    .filter((detail) => detail.raw_material.type === "external")
                    .reduce(
                      (sum, detail) => sum + Number(detail.consumed_quantity),
                      0,
                    )}{" "}
                  pc
                </div>
              </div>
              <div className="text-right">
                <div className="text-orange-100 text-sm font-medium">
                  TOTAL COST
                </div>
                <div className="text-2xl font-bold">
                  {formatCurrency(
                    row.manufacture_detail.reduce(
                      (sum, detail) =>
                        sum +
                        Number(detail.material_stock.unit_price) *
                          Number(detail.consumed_quantity),
                      0,
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <AlertDialogFooter className="border-t border-orange-200 pt-4">
          <AlertDialogCancel asChild>
            <Button
              variant="outline"
              className="border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400 transition-all duration-200"
            >
              Close Details
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
