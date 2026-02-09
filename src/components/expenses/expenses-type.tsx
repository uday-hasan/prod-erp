"use client";
import React, { useState } from "react";
import { useExpenseType, ExpenseType } from "@/hooks/expenses/useExpenseType";
import CustomPagination from "../shared/custom/CustomPagination";
import { EXPENSE_TYPES_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import { Button } from "../ui/button";
import CustomActionDropdown from "../shared/custom/CustomActionDropdown";
import { formatDate } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import CustomRadio from "../shared/custom/CustomRadio";
import { Switch } from "../ui/switch";
import { toast } from "sonner";
import CustomInput from "../shared/custom/CustomInput";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
/* ---------------- TYPES ---------------- */

export type ExpenseStatus = "active" | "inactive";

export interface ExpenseTypeData {
  id: number; // FIXED HERE
  name: string;
  status: ExpenseStatus;
}

interface BaseProps {
  open: boolean;
  loading: boolean;
  onClose: () => void;
}

export interface AddProps extends BaseProps {
  mode: "add";
  onSave: (data: { name: string; status: ExpenseStatus }) => void;
  singleData?: never;
  error: string;
}

export interface EditProps extends BaseProps {
  mode: "edit";
  onSave: (data: { name: string; status: ExpenseStatus }) => void;
  singleData: ExpenseTypeData;
  error: string;
}

export interface ViewProps extends BaseProps {
  mode: "view";
  singleData: ExpenseTypeData;
  onSave?: never;
  error?: never;
}

export type AddExpenseTypeDialogProps = AddProps | EditProps | ViewProps;

/* ---------------- MODAL ---------------- */

const AddExpenseTypeDialog: React.FC<AddExpenseTypeDialogProps> = ({
  mode,
  open,
  loading,
  onClose,
  onSave,
  singleData,
  error,
}) => {
  const title =
    mode === "add"
      ? "Add Expense Type"
      : mode === "edit"
        ? "Edit Expense Type"
        : "View Expense Type";

  const [nameValue, setNameValue] = useState(singleData?.name || "");
  const [statusValue, setStatusValue] = useState(
    singleData?.status || "active"
  );

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4 mt-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Name</label>
            <CustomInput
              disabled={mode === "view" || loading}
              value={nameValue}
              placeholder="Enter expense type name"
              onChange={(e) => setNameValue(e.target.value)}
              className={` rounded-md  ${mode === "view" ? "border-0" : "border px-3 py-2 text-sm"
                }`}
            />
          </div>

          {/* <div className="flex flex-col gap-1">
            <label className="text-sm font-medium">Status</label>
            {mode === "add" ? (
              <CustomRadio
                options={[
                  { label: "Active", value: "active" },
                  { label: "Inactive", value: "inactive" },
                ]}
                value={statusValue}
                onChange={(e) => setStatusValue(e as ExpenseStatus)}
              />
            ) : (
              <p className="capitalize"> {statusValue}</p>
            )}
          </div> */}
        </div>

        <AlertDialogFooter className="mt-6">
          {error && <p className="text-red-500">{error}</p>}
          <AlertDialogCancel onClick={onClose}>Close</AlertDialogCancel>

          {mode !== "view" && (
            <Button
              variant={"primary"}
              disabled={loading}
              onClick={() =>
                onSave?.({
                  name: nameValue,
                  status: statusValue,
                })
              }
            >
              {loading ? "Saving..." : "Save"}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

/* ---------------- TABLE ---------------- */

const ExpenseTypesTable = () => {
  const {
    data,
    filters,
    page,
    perPage,
    setFilters,
    setPage,
    total,
    setData,
    loading,
  } = useExpenseType({ hasPermission: true });

  const { token } = useSelector((state: RootState) => state.user);

  const { checkAccess } = useCheckPermission();
  const listExpenseType = checkAccess("expense_type.list");
  const createExpenseType = checkAccess("expense_type.create");
  const updateExpenseType = checkAccess("expense_type.update");
  const viewExpenseType = checkAccess("expense_type.view");

  const [modal, setModal] = useState<{
    open: boolean;
    mode: "add" | "edit" | "view";
    singleData: ExpenseType | null;
  }>({
    open: false,
    mode: "add",
    singleData: null,
  });
  const [error, setError] = useState("");
  const openAdd = () => setModal({ open: true, mode: "add", singleData: null });

  const openEdit = (item: ExpenseType) =>
    setModal({ open: true, mode: "edit", singleData: item });

  const openView = (item: ExpenseType) =>
    setModal({ open: true, mode: "view", singleData: item });

  const [addLoading, setAddLoading] = useState(false);

  const handleSave = async ({
    name,
    status,
  }: {
    name: string;
    status: ExpenseStatus;
  }) => {
    setAddLoading(true);
    setError("");
    try {
      const response = await fetch(EXPENSE_TYPES_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, status }),
      });

      const result = await response.json();

      if (result.success) {
        setData([result.data, ...(data || [])]);
        Swal.fire({
          icon: "success",
          title: "Expense Type Added",
          showConfirmButton: false,
          timer: 1500,
        });
        setModal({ open: false, mode: "add", singleData: null });
        setError("");
      } else {
        setError(result.message || "Expense Type Not Added");
      }
    } finally {
      setAddLoading(false);
    }
  };

  const handleUpdate = async ({
    name,
    status,
  }: {
    name: string;
    status: ExpenseStatus;
  }) => {
    if (!modal.singleData) return;
    setError("");
    setAddLoading(true);

    try {
      const response = await fetch(
        `${EXPENSE_TYPES_API}/${modal.singleData.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name, status }),
        }
      );

      const result = await response.json();

      if (result.success) {
        setData(
          (prev) =>
            prev?.map((item) =>
              item.id === modal.singleData!.id ? result.data : item
            ) || []
        );

        Swal.fire({
          icon: "success",
          title: "Expense Type Updated",
          showConfirmButton: false,
          timer: 1500,
        });
        setModal({ open: false, mode: "add", singleData: null });
        setError("");
      } else {
        setError(result.message || "Expense Type Not Updated");
      }
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <div className=" bg-amber-50/30 p-3 md:p-6 rounded-2xl  border border-orange-100">
      {/* Header Section */}
      <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-orange-800">
                Search Title
              </label>
              <div className="relative">
                <input
                  value={filters.name}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Enter title..."
                  className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
                />

                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  <svg
                    className="h-5 w-5 text-orange-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {createExpenseType && <div className="flex items-center gap-3">
            <Button variant="primary" onClick={openAdd}>
              + Add Expense Type
            </Button>
          </div>}
        </div>
      </div>

      {/* TABLE UI (UNTOUCHED) */}
      {listExpenseType ? <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-orange-600 text-white">
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Title
                </th>
                {/* <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Status
                </th> */}
                <th className="px-6 py-2 text-left text-sm font-bold uppercase tracking-wider">
                  Created At
                </th>
                <th className="px-6 py-2 text-center text-sm font-bold uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-orange-100">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-3">
                      <div className="h-4 w-32 bg-orange-200 rounded"></div>
                    </td>

                    <td className="px-6 py-3">
                      <div className="h-4 w-20 bg-orange-200 rounded"></div>
                    </td>

                    <td className="px-6 py-3">
                      <div className="h-4 w-28 bg-orange-200 rounded"></div>
                    </td>

                    <td className="px-6 py-3 flex justify-center">
                      <div className="h-8 w-16 bg-orange-200 rounded-lg"></div>
                    </td>
                  </tr>
                ))
                : data?.map((row, index) => {
                  const isEven = index % 2 === 0;

                  return (
                    <tr
                      key={row.id}
                      className={`transition-all hover:bg-amber-50/50 ${isEven ? "bg-orange-25/30" : "bg-white"
                        }`}
                    >
                      <td className="px-6 py-2">
                        <span className="text-sm font-semibold text-gray-900">
                          {row.name}
                        </span>
                      </td>

                      {/* <td className="px-6 py-2">
                        <UpdateExpenseTypeStatus row={row} />
                      </td> */}

                      <td className="px-6 py-2">
                        <div className="text-sm">
                          <div className="font-semibold text-gray-900">
                            {formatDate(row.created_at)}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-2 flex justify-center">
                        <CustomActionDropdown
                          canView={true}
                          handleView={() => openView(row)}
                          canEdit={true}
                          handleEdit={() => openEdit(row)}
                        />
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div> : <Unauthorized requiredPermission="" />}

      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />

      {modal.open && modal.mode === "add" && createExpenseType && (
        <AddExpenseTypeDialog
          open={modal.open}
          loading={addLoading}
          onClose={() => {
            setModal({ open: false, mode: "add", singleData: null });
            setError("");
          }}
          mode="add"
          onSave={handleSave}
          error={error}
        />
      )}

      {modal.mode === "edit" && modal.singleData && updateExpenseType && (
        <AddExpenseTypeDialog
          open={modal.open}
          loading={addLoading}
          onClose={() => {
            setModal({ open: false, mode: "add", singleData: null });
            setError("");
          }}
          mode="edit"
          onSave={handleUpdate} // ← update logic will be added below
          singleData={modal.singleData}
          error={error}
        />
      )}

      {modal.mode === "view" && modal.singleData && viewExpenseType && (
        <AddExpenseTypeDialog
          open={modal.open}
          loading={addLoading}
          onClose={() => {
            setModal({ open: false, mode: "add", singleData: null });
            setError("");
          }}
          mode="view"
          singleData={modal.singleData}
        />
      )}
    </div>
  );
};

export default ExpenseTypesTable;

const UpdateExpenseTypeStatus = ({ row }: { row: ExpenseType }) => {
  const token = useSelector((state: RootState) => state.user.token);
  const [checked, setChecked] = useState(
    row.status === "active" ? true : false
  );
  return (
    <div className="flex items-center space-x-2">
      <Switch
        id="status"
        checked={checked}
        onCheckedChange={async (checked) => {
          try {
            const res = await fetch(`${EXPENSE_TYPES_API}/${row.id}`, {
              method: "post",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                name: row.name,
                status: checked ? "active" : "inactive",
              }),
            });
            const json = await res.json();
            console.log(json);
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
