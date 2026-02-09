"use client";
import React, { Dispatch, SetStateAction, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { Eye, EyeOff, Lock, Plus, Save, X, Check, X as XIcon } from "lucide-react";
import { STAFF_LIST_API } from "@/api/api";
import Swal from "sweetalert2";
import useFetchRoleList from "@/hooks/useFetchRoleList";
import { IStaff } from "@/hooks/human-resource/useStaff";
import { useDepartments } from "@/hooks/human-resource/useDepartment";
import { Button } from "../ui/button";
import CustomInput from "../shared/custom/CustomInput";
import FileUpload from "../shared/custom/FileUpload";
import CustomBasicSelect from "../shared/custom/CustomBasicSelect";
import CustomRadio from "../shared/custom/CustomRadio";

interface Props {
  setUser: Dispatch<SetStateAction<IStaff[] | null>>;
}

// Password validation helper
const validatePassword = (password: string) => {
  return {
    minLength: password.length >= 8,
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    hasUpperAndLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
  };
};

const AddStaff = ({ setUser }: Props) => {
  const [editData, setEditData] = useState({
    name: "",
    phone: "",
    email: "",
    designation: "",
    profile_picture: "" as File | string,
    role: "",
    dob: "",
    gender: "male" as "male" | "female" | "other",
    password: "",
    department_id: "",
    user_type: "staff" as "staff" | "sales",
    salary_amount: 0,
    tada_limit: 0,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const { error, token } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  // Password validation
  const passwordValidation = validatePassword(editData.password);
  const isPasswordValid =
    passwordValidation.minLength &&
    passwordValidation.hasSpecialChar &&
    passwordValidation.hasUpperAndLower &&
    passwordValidation.hasNumber;

  const { roleNames, loading: roleLoading } = useFetchRoleList({
    token: token as string,
    hasPermission: true,
  });

  const { data: departments, loading: departmentLoading } = useDepartments({
    hasPermission: true,
  });
  const handleOpenAddModal = () => {
    if (openAddModal) {
      dispatch(setError(null));
      setOpenAddModal(false);
    } else {
      setOpenAddModal(true);
    }
  };

  const handleSave = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("phone", editData.phone);
      formData.append("email", editData.email);
      formData.append("designation", editData.designation);
      formData.append("role", editData.role);
      formData.append("dob", editData.dob);
      formData.append("gender", editData.gender);
      formData.append("password", editData.password);
      if (editData.department_id) {
        formData.append("departments[]", editData.department_id);
      }
      formData.append("user_type", editData.user_type);
      formData.append("salary_amount", editData.salary_amount.toString());
      formData.append("tada_limit", editData.tada_limit.toString());

      if (editData.profile_picture) {
        formData.append("profile_picture", editData.profile_picture);
      }

      const response = await fetch(STAFF_LIST_API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },

        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setOpenAddModal(false);
        setUser((prev) => [result.data, ...(prev || [])]);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "User created successfully",
        });
        setEditData({
          name: "",
          phone: "",
          email: "",
          designation: "",
          profile_picture: "" as File | string,
          role: "",
          dob: "",
          gender: "male" as "male" | "female" | "other",
          password: "",
          department_id: "",
          user_type: "staff" as "staff" | "sales",
          salary_amount: 0,
          tada_limit: 0,
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(result.message || "Something went wrong when creating user")
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={openAddModal} onOpenChange={setOpenAddModal}>
      <DialogTrigger asChild>
        <Button onClick={handleOpenAddModal} variant={"primary"}>
          <Plus className="h-4 w-4" />
          Add Staff
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-orange-800">
            Create new staff
          </DialogTitle>
          <DialogDescription>Add you staff information below</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name
            </label>
            <CustomInput
              type="text"
              value={editData.name || ""}
              onChange={(e) =>
                setEditData({ ...editData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>
            <CustomInput
              type="tel"
              value={editData.phone || ""}
              onChange={(e) =>
                setEditData({ ...editData, phone: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <CustomInput
              type="email"
              value={editData.email || ""}
              onChange={(e) =>
                setEditData({ ...editData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* Designation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Designation
            </label>
            <CustomInput
              type="text"
              value={editData.designation || ""}
              onChange={(e) =>
                setEditData({ ...editData, designation: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture
            </label>
            <FileUpload
              file={editData.profile_picture}
              onChange={(e) => setEditData({ ...editData, profile_picture: e })}
            />
          </div>
          {/* salary_amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Salary Amount
            </label>
            <CustomInput
              type="number"
              value={editData.salary_amount.toString() || ""}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  salary_amount: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>
          {/* tada_limit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              TA-DA Limit
            </label>
            <CustomInput
              type="number"
              value={editData.tada_limit.toString() || ""}
              onChange={(e) =>
                setEditData({
                  ...editData,
                  tada_limit: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div>

          {/* User Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User Type
            </label>
            <CustomBasicSelect
              className="!py-5"
              data={[
                { label: "Sales Person", value: "sales" },
                { label: "Staff", value: "staff" },
              ]}
              value={editData.user_type}
              onChange={(e) =>
                setEditData({ ...editData, user_type: e as "sales" | "staff" })
              }
            />
          </div>
          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <CustomBasicSelect
              className="!py-5"
              data={roleNames?.map((item) => ({ label: item, value: item }))}
              value={editData.role}
              onChange={(e) => setEditData({ ...editData, role: e })}
            />
          </div>
          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <CustomBasicSelect
              className="!py-5"
              data={
                departments?.map((item) => ({
                  label: item.name,
                  value: item.id.toString(),
                }))!
              }
              value={editData.department_id}
              onChange={(e) => setEditData({ ...editData, department_id: e })}
            />
          </div>

          {/* DOB */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth
            </label>
            <CustomInput
              type="date"
              value={editData.dob || ""}
              onChange={(e) =>
                setEditData({ ...editData, dob: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
            />
          </div> */}

          {/* Gender */}
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gender
            </label>
            <div className="flex space-x-4">
              <CustomRadio
                options={[
                  { label: "Male", value: "male" },
                  { label: "Female", value: "female" },
                  { label: "Other", value: "other" },
                ]}
                value={editData.gender}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    gender: e as "male" | "female" | "other",
                  })
                }
              />
            </div>
          </div> */}

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Password
            </label>
            <div className="relative">
              <CustomInput
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={editData.password}
                onChange={(e) =>
                  setEditData({ ...editData, password: e.target.value })
                }
                placeholder="Enter your password"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
              >
                {showPassword ? (
                  <EyeOff
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                ) : (
                  <Eye
                    size={20}
                    className="text-gray-400 hover:text-gray-600"
                  />
                )}
              </button>
            </div>

            {/* Password Validation List */}
            {editData.password && (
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
              disabled={loading || !isPasswordValid}
              onClick={handleSave}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddStaff;
