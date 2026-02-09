"use client";
import React, { useEffect, useState, useMemo } from "react";
import { CloudCog, Eye, EyeOff, Pencil, Plus, Save, Trash, X, DollarSign, Key, Check, X as XIcon } from "lucide-react";
import { SALES_TARGET_API, STAFF_LIST_API, TADA_API } from "@/api/api";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import AddStaff from "./AddStaff";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { IStaff, useStaff } from "@/hooks/human-resource/useStaff";
import CustomPagination from "../shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import CustomActionDropdown from "../shared/custom/CustomActionDropdown";
import { Switch } from "../ui/switch";
import { toast } from "sonner";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import {
  MenubarItem,
} from "../ui/menubar";
import { setError } from "@/redux/features/user/userSlice";
import CustomInput from "../shared/custom/CustomInput";
import { toYMD } from "@/lib/utils";
import { formatCurrency } from "@/lib/fotmatCurrency";
import CustomBasicSelect from "../shared/custom/CustomBasicSelect";

// ---------- Types ----------

// Password validation helper
const validatePassword = (password: string) => {
  return {
    minLength: password.length >= 8,
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    hasUpperAndLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
  };
};

// ResetPasswordModal Component
const ResetPasswordModal = ({
  row,
  openModal,
  setOpenModal,
}: {
  row: IStaff;
  openModal: boolean;
  setOpenModal: (open: boolean) => void;
}) => {
  const { token, user } = useSelector((state: RootState) => state.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [formData, setFormData] = useState({
    password: "",
    password_confirmation: "",
  });

  const passwordValidation = validatePassword(formData.password);
  const isPasswordValid =
    passwordValidation.minLength &&
    passwordValidation.hasSpecialChar &&
    passwordValidation.hasUpperAndLower &&
    passwordValidation.hasNumber;
  const isPasswordMatch = formData.password === formData.password_confirmation && formData.password_confirmation !== "";

  const handleSubmit = async () => {
    if (!isPasswordValid) {
      setError("Please meet all password requirements");
      return;
    }
    if (!isPasswordMatch) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${STAFF_LIST_API}/${row.id}/update-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          password: formData.password,
          password_confirmation: formData.password_confirmation,
        }),
      });
      const json = await res.json();
      if (json.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text: json.message || "Password reset successfully",
        });
        setOpenModal(false);
        setFormData({ password: "", password_confirmation: "" });
      } else {
        setError(json.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      setError("An error occurred while resetting password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={openModal} onOpenChange={setOpenModal}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Reset Password for {row.name}
          </DialogTitle>
          <DialogDescription>
            Set a new password for {row.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Password Field */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              New Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="Enter new password"
                className="w-full rounded-xl border-2 border-gray-200 bg-white pl-4 pr-12 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                {showPassword ? (
                  <EyeOff size={20} className="text-gray-400 hover:text-gray-600" />
                ) : (
                  <Eye size={20} className="text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>

            {/* Password Validation List */}
            {formData.password && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2">
                  {passwordValidation.minLength ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <XIcon size={16} className="text-red-600" />
                  )}
                  <span className={`text-sm ${passwordValidation.minLength ? "text-green-600" : "text-red-600"}`}>
                    Must be 8 characters
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordValidation.hasSpecialChar ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <XIcon size={16} className="text-red-600" />
                  )}
                  <span className={`text-sm ${passwordValidation.hasSpecialChar ? "text-green-600" : "text-red-600"}`}>
                    Must include special character
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordValidation.hasUpperAndLower ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <XIcon size={16} className="text-red-600" />
                  )}
                  <span className={`text-sm ${passwordValidation.hasUpperAndLower ? "text-green-600" : "text-red-600"}`}>
                    Must include capital and small letter
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {passwordValidation.hasNumber ? (
                    <Check size={16} className="text-green-600" />
                  ) : (
                    <XIcon size={16} className="text-red-600" />
                  )}
                  <span className={`text-sm ${passwordValidation.hasNumber ? "text-green-600" : "text-red-600"}`}>
                    Must include number
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Password Confirmation Field */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Confirm Password *
            </label>
            <div className="relative">
              <input
                type={showPasswordConfirmation ? "text" : "password"}
                value={formData.password_confirmation}
                onChange={(e) =>
                  setFormData({ ...formData, password_confirmation: e.target.value })
                }
                placeholder="Confirm new password"
                className="w-full rounded-xl border-2 border-gray-200 bg-white pl-4 pr-12 py-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                {showPasswordConfirmation ? (
                  <EyeOff size={20} className="text-gray-400 hover:text-gray-600" />
                ) : (
                  <Eye size={20} className="text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>

            {/* Password Match Validation */}
            {formData.password_confirmation && (
              <div className="mt-2 flex items-center gap-2">
                {isPasswordMatch ? (
                  <>
                    <Check size={16} className="text-green-600" />
                    <span className="text-sm text-green-600">Passwords match</span>
                  </>
                ) : (
                  <>
                    <XIcon size={16} className="text-red-600" />
                    <span className="text-sm text-red-600">Passwords do not match</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Error + Actions */}
        <div className="mt-4 w-full flex flex-col">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-2 rounded-lg mb-3 flex items-center space-x-2">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <DialogClose asChild>
              <button
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setOpenModal(false);
                  setFormData({ password: "", password_confirmation: "" });
                  setError("");
                }}
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </DialogClose>

            <button
              disabled={loading || !isPasswordValid || !isPasswordMatch}
              onClick={handleSubmit}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? "Resetting..." : "Reset Password"}</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// SetTada Component - defined before Staff to avoid hoisting issues
const SetTada = ({
  row,
  openAddModal,
  setOpenAddModal,
}: {
  row: IStaff;
  openAddModal: boolean;
  setOpenAddModal: (open: boolean) => void;
}) => {
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const handleOpenAddModal = () => {
    if (openAddModal) {
      dispatch(setError(null));
      setOpenAddModal(false);
    } else {
      setOpenAddModal(true);
    }
  };

  const [editData, setEditData] = useState({
    sources_of_costing: "",
    amount: 0,
    date: toYMD(new Date()),
    remarks: "",
  });

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await fetch(TADA_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          employee_id: row.id,
          ...editData,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast(json.message || "TA-DA set successfully", {
          position: "top-right",
          duration: 2500,
          style: {
            background: "#FFF7ED",
            color: "#C2410C",
            border: "1px solid #FDBA74",
            fontWeight: "600",
          },
        });
        setOpenAddModal(false);
      } else {
        toast(json.message || "Something went wrong!", {
          position: "top-right",
          duration: 3000,
          style: {
            background: "#FEF2F2",
            color: "#B91C1C",
            border: "1px solid #FCA5A5",
            fontWeight: "600",
          },
        });
      }
    } catch (error) {
      console.error("Error setting TA-DA:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
      <DialogTrigger asChild>
        <Button onClick={handleOpenAddModal} variant={"primary"}>
          <Plus className="h-4 w-4" />
          Set TA-DA
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Set TA-DA for {row.name}
          </DialogTitle>
          <DialogDescription>
            Set Travel Allowance - Daily Allowance for {row.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Source of Costing */}
          <div>
            <CustomInput
              label="Source of Costing"
              required
              type="text"
              value={editData.sources_of_costing}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  sources_of_costing: e.target.value,
                })
              }
              placeholder="Enter source of costing"
            />
          </div>

          {/* Amount */}
          <div>
            <CustomInput
              label="Amount (৳)"
              required
              type="number"
              value={editData.amount.toString() || "0"}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  amount: Number(e.target.value),
                })
              }
              placeholder="Enter amount"
            />
          </div>

          {/* Date */}
          <div>
            <CustomInput
              label="Date"
              required
              type="date"
              value={editData.date}
              onChange={(e) =>
                setEditData({ ...editData, date: e.target.value })
              }
            />
          </div>

          {/* Remarks */}
          <div>
            <CustomInput
              label="Remarks"
              type="text"
              value={editData.remarks || ""}
              onChange={(e) =>
                setEditData({ ...editData, remarks: e.target.value })
              }
              placeholder="Enter remarks (optional)"
            />
          </div>
        </div>

        {/* Error + Actions */}
        <div className="mt-2 w-full flex flex-col">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-2 rounded-lg mb-2 flex items-center space-x-1">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <DialogClose asChild>
              <button
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setOpenAddModal(false);
                  dispatch(setError(""));
                }}
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </DialogClose>

            <button
              disabled={loading}
              onClick={handleSave}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? "Setting..." : "Set TA-DA"}</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Staff: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const { user } = useSelector((state: RootState) => state.user);
  const editStaff = checkAccess("user.update");
  const viewStaff = checkAccess("user.view");
  const listStaffs = checkAccess("user.list");
  const addStaff = checkAccess("user.create");
  const deleteStaff = checkAccess("user.delete");
  const {
    data: users,
    setData: setUsers,
    filters,
    setFilters,
    handleDelete,
    loading,
    page,
    setPage,
    perPage,
    total,
  } = useStaff({ hasPermission: listStaffs });

  const router = useRouter();
  const [visibleSalaries, setVisibleSalaries] = useState<Set<number>>(
    new Set()
  );

  const toggleSalary = (id: number) => {
    setVisibleSalaries((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };
  const [openSet, setOpenSet] = useState<{ open: boolean; row: IStaff | null }>(
    {
      open: false,
      row: null,
    }
  );
  const [openTada, setOpenTada] = useState<{ open: boolean; row: IStaff | null }>({
    open: false,
    row: null,
  });
  const [openResetPassword, setOpenResetPassword] = useState<{ open: boolean; row: IStaff | null }>({
    open: false,
    row: null,
  });
  return (
    <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header Section (same as before) */}
      {(listStaffs || addStaff) && (
        <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow md:border border-orange-100">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Filters */}
            {listStaffs && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-orange-800">
                    Search User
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
                      placeholder="Enter user name..."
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
            )}

            {/* Actions */}
            {addStaff && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <AddStaff setUser={setUsers} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
        <div className="overflow-x-auto">
          {listStaffs ? (
            <table className="min-w-full">
              <thead>
                <tr className="bg-orange-600 text-white">
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Name & Role
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Contact Info
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Created By
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Department
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-bold uppercase">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-bold uppercase">
                    Salary
                  </th>
                  {(viewStaff || deleteStaff) && (
                    <th className="px-6 py-4 text-center text-sm font-bold uppercase">
                      Action
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {loading || users === null ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <p className="text-xl font-semibold text-orange-600">
                        Loading...
                      </p>
                    </td>
                  </tr>
                ) : users.length > 0 ? (
                  users.map((row, index) => {
                    const isEven = index % 2 === 0;
                    return (
                      <tr
                        key={row.id}
                        className={`transition-all hover:bg-amber-50/50 ${isEven ? "bg-orange-25/30" : "bg-white"
                          }`}
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-900">
                            {row.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            Username: {row.username}
                          </div>
                          <div className="text-xs text-orange-600 capitalize font-medium mt-1">
                            {row.user_type === "sales"
                              ? "Salesman"
                              : row.user_type === "admin"
                                ? "Admin"
                                : "Employee"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-900">{row.email}</div>
                          <div className="text-sm text-gray-500">
                            {row.phone}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="font-semibold text-gray-900">
                              {row.parent || "N/A"}
                            </div>
                            <div className="text-orange-600 font-medium">
                              {row.roles[0]?.name || "User"}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-700">
                            {row.departments?.map((d) => d.name).join(", ") ||
                              "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <UpdateStaffStatus row={row} />
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-gray-900">
                          <div
                            className="cursor-pointer select-none"
                            onClick={() => toggleSalary(row.id)}
                          >
                            {visibleSalaries.has(row.id)
                              ? formatCurrency(row.salary_amount || 0)
                              : "****"}
                          </div>
                        </td>
                        {(viewStaff || deleteStaff) && (
                          <td className="px-6 py-4  text-center">
                            <div className="flex items-center justify-end gap-3 h-full">
                              {row.user_type === "sales" && row.sale_targets.length < 2 && (
                                <Button
                                  variant={"primary"}
                                  onClick={() =>
                                    setOpenSet({ open: true, row })
                                  }
                                >
                                  Set Target
                                </Button>
                              )}

                              <CustomActionDropdown
                                canView={viewStaff || editStaff}
                                // canDelete={deleteStaff}
                                // handleDelete={() => handleDelete(row.id)}
                                handleView={() =>
                                  router.push(
                                    `/human-resource/staffs/${row.id}`
                                  )
                                }
                              >
                                {user?.user_type === "admin" ? [
                                  <MenubarItem
                                    key="reset-password"
                                    onClick={() => setOpenResetPassword({ open: true, row })}
                                    className="cursor-pointer hover:bg-indigo-50 focus:bg-indigo-50 transition-colors group"
                                  >
                                    <div className="flex items-center gap-3 w-full py-1">
                                      <div className="w-8 h-8 rounded-md bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                                        <Key className="h-4 w-4 text-indigo-600" />
                                      </div>
                                      <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600">
                                        Reset Password
                                      </span>
                                    </div>
                                  </MenubarItem>
                                ] : undefined}
                              </CustomActionDropdown>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <p className="text-xl font-semibold text-orange-600">
                        No users found
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <Unauthorized requiredPermission="user.list" />
          )}
        </div>
      </div>
      {/* Dynamic Pagination (only if >10) */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />
      {openSet.open && openSet.row && (
        <SetTarget
          row={openSet.row}
          openAddModal={openSet.open}
          setOpenAddModal={() => setOpenSet({ open: false, row: null })}
        />
      )}
      {openTada.open && openTada.row && (
        <SetTada
          row={openTada.row}
          openAddModal={openTada.open}
          setOpenAddModal={() => setOpenTada({ open: false, row: null })}
        />
      )}
      {openResetPassword.open && openResetPassword.row && (
        <ResetPasswordModal
          row={openResetPassword.row}
          openModal={openResetPassword.open}
          setOpenModal={() => setOpenResetPassword({ open: false, row: null })}
        />
      )}
    </div>
  );
};

export default Staff;

const UpdateStaffStatus = ({ row }: { row: IStaff }) => {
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
            const res = await fetch(`${STAFF_LIST_API}/${row.id}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                ...row,
                status: checked ? "active" : "inactive",
                profile_picture: null,
                role: row.roles[0].name,
                departments:
                  row.departments.length > 0 ? [row.departments[0].id] : [],
              }),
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
            console.error("Error updating staff status:", error);
          }
        }}
        className="data-[state=checked]:bg-orange-500 data-[state=unchecked]:bg-gray-300"
      />
    </div>
  );
};

const SetTarget = ({
  row,
  openAddModal,
  setOpenAddModal,
}: {
  row: IStaff;
  openAddModal: boolean;
  setOpenAddModal: (open: boolean) => void;
}) => {
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const handleOpenAddModal = () => {
    if (openAddModal) {
      dispatch(setError(null));
      setOpenAddModal(false);
    } else {
      setOpenAddModal(true);
    }
  };
  const [editData, setEditData] = useState({
    product_grade: "monograde" as "monograde" | "multigrade",
    target_date: toYMD(new Date()),
    target_type: "quantity" as "quantity" | "amount",
    target_source: "auto" as "manual" | "auto",
    commission_type: "fixed" as "fixed" | "percent",
    commission_value: 0,
    remarks: "",
    target_order: 0,
    target_amount: 0,
    target_quantity: 0,
    total_achieved: 0,
    total_achieved_percent: 0,
  });

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${SALES_TARGET_API}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...editData,
          sales_person_id: row.id,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast(json.message || "Target set successfully", {
          position: "top-right",
          duration: 2500,
          style: {
            background: "#FFF7ED", // light orange bg
            color: "#C2410C", // deep orange text
            border: "1px solid #FDBA74", // orange-300 border
            fontWeight: "600",
          },
        });
        setOpenAddModal(false);
      } else {
        toast(json.message || "Something went wrong!", {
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
      console.error("Error setting target:", error);
    } finally {
      setLoading(false);
    }
  };

  const dropdownData = [
    { value: "monograde", label: "MonoGrade" },
    { value: "multigrade", label: "MultiGrade" },
  ];

  const existingGrades = row?.sale_targets?.map(
    (target) => target.product_grade
  ) ?? [];

  const filteredDropdownData = dropdownData.filter(
    (item) => !existingGrades.includes(item.value)
  );
  return (
    <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
      <DialogTrigger asChild>
        <Button onClick={handleOpenAddModal} variant={"primary"}>
          <Plus className="h-4 w-4" />
          Set Target
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Set target for {row.name}
          </DialogTitle>
          <DialogDescription>Set target for {row.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Grade */}
          <div>

            <CustomBasicSelect
              label="Product Grade"
              data={filteredDropdownData}
              required
              value={editData.product_grade}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  product_grade: e as "monograde" | "multigrade",
                })
              }

            />
          </div>
          {/* Name */}
          <div>

            <CustomInput
              label="Target Quantity"
              required
              type="number"
              value={editData.target_quantity.toString() || "0"}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  target_quantity: Number(e.target.value),
                })
              }

            />
          </div>

          {/* Commission Type */}
          <div>

            <CustomBasicSelect
              label="Commission Type"
              data={[
                {
                  value: "fixed",
                  label: "Fixed(৳)",
                },
                {
                  value: "percent",
                  label: "Percent(%)",
                },
              ]}
              required
              value={editData.commission_type}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  commission_type: e as "fixed" | "percent",
                })
              }

            />
          </div>

          {/* Commission Value */}
          <div>

            <CustomInput
              label={`Commission Value (${editData.commission_type === "fixed" ? "৳" : "%"})`}
              required
              type="number"
              value={editData.commission_value.toString() || "0"}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  commission_value: Number(e.target.value),
                })
              }

            />
          </div>


          {/* Remarks */}
          <div>
            <CustomInput
              label="Remarks"
              type="text"
              value={editData.remarks || ""}
              onChange={(e) =>
                setEditData({ ...editData, remarks: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>
        </div>

        {/* Error + Actions */}
        <div className="mt-2 w-full flex flex-col">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-2 rounded-lg mb-2 flex items-center space-x-1">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <DialogClose asChild>
              <button
                className="flex items-center space-x-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setOpenAddModal(false);
                  dispatch(setError(""));
                }}
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </DialogClose>

            <Button
              variant={"primary"}
              disabled={loading || !editData.product_grade || !editData.target_quantity || !editData.commission_type || !editData.commission_value}
              onClick={handleSave}
            >
              <Save className="w-4 h-4" />
              <span>{loading ? "Setting..." : "Set"}</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
