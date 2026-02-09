"use client";
import { SALES_TARGET_API, STAFF_LIST_API } from "@/api/api";
import { setError } from "@/redux/features/user/userSlice";
import { User } from "@/redux/features/user/userTypes";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState, useTransition } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  Shield,
  AlertCircle,
  Loader2,
  Badge,
  Edit,
  X,
  Save,
  Target,
  FileText,
  Eye,
  Filter,
} from "lucide-react";
import Swal from "sweetalert2";
import useFetchRoleList from "@/hooks/useFetchRoleList";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import { useDepartments } from "@/hooks/human-resource/useDepartment";
import Link from "next/link";
import { Button } from "../ui/button";
import CustomInput from "../shared/custom/CustomInput";
import { formatCurrency } from "@/lib/fotmatCurrency";
import CustomBasicSelect from "../shared/custom/CustomBasicSelect";
import { useGetSalaries, SalaryType } from "@/hooks/human-resource/useGetSalaries";
import CustomPagination from "../shared/custom/CustomPagination";
import MonthSelectModal from "../shared/MonthSelectModal";

interface Permission {
  id: number;
  name: string;
  group_name: string;
}

interface Role {
  id: number;
  name: string;
  guard_name: string;
  permissions: Record<string, Permission[]> | [];
}

const tagColors = [
  "bg-orange-100 text-orange-800 border-orange-300",
  "bg-orange-200 text-orange-900 border-orange-400",
  "bg-orange-50 text-orange-700 border-orange-200",
  "bg-amber-100 text-amber-800 border-amber-300",
  "bg-amber-200 text-amber-900 border-amber-400",
];

function groupPermissions(perms: string[]) {
  return perms.reduce((acc: Record<string, Permission[]>, perm, index) => {
    const [group] = perm.split(".");
    if (!acc[group]) acc[group] = [];
    acc[group].push({
      id: index + 1,
      name: perm,
      group_name: group,
    });
    return acc;
  }, {});
}
const renderGroupedPermissions = (
  permissions: Record<string, Permission[]> | []
) => {
  const modify = groupPermissions(permissions as string[]);
  if (!modify || Array.isArray(modify) || Object.keys(modify).length === 0) {
    return <span className="text-orange-400 italic">No Permissions</span>;
  }

  return (
    <div className="space-y-3 flex flex-col md:flex-row gap-4">
      {Object.entries(modify).map(([groupName, perms], groupIndex) => (
        <div key={groupName} className="border-l-4 border-orange-300 pl-3">
          <h4 className="text-sm font-semibold text-orange-800 mb-2 capitalize">
            {groupName.replace("-", " ")}
          </h4>
          <div className="flex flex-col gap-2">
            {perms.map((perm: Permission, permIndex) => {
              const color = tagColors[permIndex % tagColors.length];
              return (
                <span
                  key={perm.id}
                  className={`px-2 py-1 rounded-md text-xs font-medium border ${color} capitalize`}
                >
                  {perm.name.split(".")[1] || perm.name}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

const TransactionModal = ({
  isOpen,
  onClose,
  transactions,
  employeeName,
}: {
  isOpen: boolean;
  onClose: () => void;
  transactions: SalaryType["transactions"];
  employeeName: string;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            Transactions for {employeeName}
          </h2>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No transactions found for this salary record.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-700">
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Expense Type
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right font-semibold border-b">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Creator
                    </th>
                    <th className="px-4 py-3 text-left font-semibold border-b">
                      Approver
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b last:border-b-0 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 text-gray-800 whitespace-nowrap">
                        {transaction.expense_date}
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        {transaction.expense_type.name}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${transaction.status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                          }`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-800 text-right font-medium">
                        {formatCurrency(parseFloat(transaction.amount))}
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        <div>
                          <div className="font-medium">{transaction.creator.name}</div>
                          <div className="text-xs text-gray-500">{transaction.creator.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        {transaction.approver ? (
                          <div>
                            <div className="font-medium">{transaction.approver.name}</div>
                            <div className="text-xs text-gray-500">{transaction.approver.email}</div>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

const ReadStaff = ({ id }: { id: number }) => {
  const { checkAccess } = useCheckPermission();
  const editStaff = checkAccess("user.update");
  const viewStaff = checkAccess("user.view");
  const roleList = checkAccess("role.list");
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { token, error } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const [currUser, setCurrUser] = useState<null | User>(null);
  const [editData, setEditData] = useState<any>({});
  const { roleNames } = useFetchRoleList({
    token: token as string,
    hasPermission: roleList,
  });
  const { data: departments } = useDepartments({ hasPermission: true });

  // Month filter state
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [isMonthModalOpen, setIsMonthModalOpen] = useState(false);

  // Format month for API (yyyy-MM)
  const formattedMonth = selectedMonth ? selectedMonth.substring(0, 7) : undefined;

  const {
    data: salaries,
    loading: salaryLoading,
    error: salaryError,
    page,
    setPage,
    total,
    perPage
  } = useGetSalaries(true, 5, false, id, formattedMonth);
  const [selectedSalary, setSelectedSalary] = useState<SalaryType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleViewTransactions = (salary: SalaryType) => {
    setSelectedSalary(salary);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSalary(null);
  };
  useEffect(() => {
    if (!viewStaff) {
      return;
    }
    const fetchUser = async () => {
      try {
        const response = await fetch(`${STAFF_LIST_API}/${id}`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const result = await response.json();
        if (result.success) {
          setCurrUser(result.data);
          setEditData({
            name: result.data.name || "",
            username: result.data.username || "",
            email: result.data.email || "",
            phone: result.data.phone || "",
            profile_picture: null,
            nid: result.data.nid || "",
            thana: result.data.thana || "",
            district: result.data.district || "",
            division: result.data.division || "",
            country: result.data.country || "",
            city: result.data.city || "",
            street_address: result.data.street_address || "",
            post_code: result.data.post_code || "",
            designation: result.data.designation || "",
            dob: result.data.dob || "",
            gender: result.data.gender || "male",
            website: result.data.website || "",
            status: result.data.status || "active",
            role: result.data.roles[0].name || "",
            department_id: result.data.departments?.[0]?.id || "",
            salary_amount: result.data.salary_amount || "",
            user_type: result.data.user_type || "staff",
            tada_limit: result.data.tada?.tada_limit || "",
          });
          dispatch(setError(null));
        } else {
          dispatch(setError(result.message || "User not found"));
        }
      } catch (error) {
        console.log(error);
      }
    };
    startTransition(() => {
      fetchUser();
    });
  }, [id, token]);

  const EditInput = React.useCallback(
    ({
      label,
      value,
      onChange,
      type = "text",
      placeholder = "",
    }: {
      label: string;
      value: string;
      type?: any;
      placeholder?: string;
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    }) => (
      <div>
        <span className="text-sm font-semibold text-orange-600">{label}</span>
        <input
          type={type}
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full mt-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all duration-200 bg-white/70 hover:bg-white placeholder-orange-400"
        />
      </div>
    ),
    []
  );

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to original user data
    if (currUser) {
      setEditData({
        name: currUser.name || "",
        username: currUser.username || "",
        email: currUser.email || "",
        phone: currUser.phone || "",
        profile_picture: null,
        nid: currUser.nid || "",
        thana: currUser.thana || "",
        district: currUser.district || "",
        division: currUser.division || "",
        country: currUser.country || "",
        city: currUser.city || "",
        street_address: currUser.street_address || "",
        post_code: currUser.post_code || "",
        designation: currUser.designation || "",
        dob: currUser.dob || "",
        gender: currUser.gender || "male",
        website: currUser.website || "",
        department_id: currUser.departments?.[0]?.id || "",
        status: currUser.status || "active",
        salary_amount: currUser.salary_amount || "",
        user_type: currUser.user_type || "staff",
        tada_limit: currUser.tada?.tada_limit || "",
      });
    }
    dispatch(setError(null));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("_method", "POST");
      Object.keys(editData).forEach((key) => {
        if (key === "profile_picture" && editData[key]) {
          formData.append(key, editData[key]);
        } else if (key !== "profile_picture" && editData[key] !== null) {
          if (key === "tada_limit") {
            formData.append(key, editData[key]);
          } else {
            formData.append(key, editData[key]);
          }
        }
      });
      if (editData.department_id) {
        formData.append("departments[]", editData.department_id);
      }
      for (const [key, value] of formData.entries()) {
        console.log(key, value);
      }

      const response = await fetch(`${STAFF_LIST_API}/${id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setCurrUser(result.data);
        setIsEditing(false);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "User updated successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(result.message || "Something went wrong when updating user")
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (!viewStaff) {
    return <Unauthorized requiredPermission="user.view" />;
  }
  // Loading State
  if (isPending) {
    return (
      <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center justify-center space-x-3">
          <Loader2 className="h-8 w-8 text-orange-600 animate-spin" />
          <div className="text-lg font-semibold text-orange-800">
            Loading staff details...
          </div>
        </div>
        <div className="mt-6 space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-orange-200 rounded-lg w-full"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="bg-gradient-to-br from-red-50 via-orange-50 to-red-50 border-2 border-red-300 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center space-x-4 mb-4">
          <div className="bg-red-100 p-3 rounded-full">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-red-800">
              Error Loading Staff
            </h3>
            <p className="text-red-600 font-medium">
              Unable to fetch staff information
            </p>
          </div>
        </div>
        <div className="bg-red-100 border border-red-300 rounded-xl p-4">
          <p className="text-red-800 font-medium">{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Try Again
        </button>
      </div>
    );
  }

  // No User Found
  if (!currUser) {
    return (
      <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl p-8 shadow-xl text-center">
        <div className="bg-orange-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
          <UserIcon className="h-10 w-10 text-orange-600" />
        </div>
        <h3 className="text-xl font-bold text-orange-800 mb-2">
          No Staff Found
        </h3>
        <p className="text-orange-600">
          The requested staff member could not be found.
        </p>
      </div>
    );
  }

  // Format date function
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl shadow-2xl overflow-hidden">
      {/* Header Section */}
      <div className="bg-orange-600 p-6 text-white flex justify-between">
        <div className="flex items-center space-x-6">
          <div className="relative">
            {currUser.profile_picture ? (
              <img
                src={currUser.profile_picture}
                alt={currUser.name}
                className="w-20 h-20 rounded-full border-white object-cover"
              />
            ) : (
              <div className="w-20 h-20 bg-white/20 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                <UserIcon className="h-10 w-10 text-white" />
              </div>
            )}
            {isEditing && (
              <div className="absolute -bottom-2 -right-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      profile_picture: e.target.files
                        ? e.target.files[0]
                        : null,
                    })
                  }
                  className="w-8 h-8 opacity-0 cursor-pointer absolute"
                />
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center cursor-pointer">
                  <Edit className="h-4 w-4 text-white" />
                </div>
              </div>
            )}
            <div
              className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white ${currUser.status === "active" ? "bg-green-500" : "bg-red-500"
                }`}
            ></div>
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) =>
                    setEditData({ ...editData, name: e.target.value })
                  }
                  className="text-2xl font-bold bg-white/20 border border-white/30 rounded px-2 py-1 text-white placeholder-white/70"
                  placeholder="Full Name"
                />

                <select
                  value={editData.status}
                  onChange={(e) =>
                    setEditData({ ...editData, status: e.target.value })
                  }
                  className="px-3 py-1 rounded-full text-xs font-bold bg-white text-orange-600"
                >
                  <option value="active">ACTIVE</option>
                  <option value="inactive">INACTIVE</option>
                </select>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold mb-1">{currUser.name}</h1>
                <p className="text-orange-100 font-medium">
                  @{currUser.username}
                </p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge className="h-4 w-4" />
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${currUser.status === "active"
                      ? "bg-green-500 text-white"
                      : "bg-red-500 text-white"
                      }`}
                  >
                    {currUser.status.toUpperCase()}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
        {currUser.user_type === "sales" && <div >
          <Button variant={"secondary"} asChild>

            <Link href={`/reports/sales/sales-person?sales_person=${currUser.id}`} className="">
              Sales Reports
            </Link>
          </Button>
        </div>}
      </div>

      {/* Details Section */}
      <div className="p-6 space-y-6">
        {/* Contact Information */}
        <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
          <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
            <Mail className="h-5 w-5" />
            <span>Contact Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isEditing ? (
              <>
                <EditInput
                  label="Email"
                  value={editData.email}
                  onChange={(e) =>
                    setEditData({ ...editData, email: e.target.value })
                  }
                  type="email"
                  placeholder="Enter email"
                />
                <EditInput
                  label="Phone"
                  value={editData.phone}
                  onChange={(e) =>
                    setEditData({ ...editData, phone: e.target.value })
                  }
                  type="tel"
                  placeholder="Enter phone"
                />
                {/* <EditInput
                  label="Website"
                  value={editData.website}
                  onChange={(e) =>
                    setEditData({ ...editData, website: e.target.value })
                  }
                  type="url"
                  placeholder="Enter website"
                /> */}
              </>
            ) : (
              <>
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-orange-600" />
                  <span className="text-orange-800 font-medium">
                    {currUser.email}
                  </span>
                </div>
                {currUser.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-orange-600" />
                    <span className="text-orange-800 font-medium">
                      {currUser.phone}
                    </span>
                  </div>
                )}
                {/* {currUser.website && (
                  <div className="flex items-center space-x-3">
                    <Globe className="h-4 w-4 text-orange-600" />
                    <span className="text-orange-800 font-medium">
                      {currUser.website}
                    </span>
                  </div>
                )} */}
              </>
            )}
          </div>
        </div>

        {/* Personal Information */}
        <div
          className={`bg-white/70 rounded-xl p-5 border border-orange-200 ${isEditing && ""
            }`}
        >
          <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
            <UserIcon className="h-5 w-5" />
            <span>Personal Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isEditing ? (
              <>
                <EditInput
                  label="Designation"
                  value={editData.designation}
                  onChange={(e) =>
                    setEditData({ ...editData, designation: e.target.value })
                  }
                  placeholder="Enter designation"
                />
                {/* <EditInput
                  label="Date of Birth"
                  value={editData.dob}
                  onChange={(e) =>
                    setEditData({ ...editData, dob: e.target.value })
                  }
                  type="date"
                /> */}
                {/* <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Gender
                  </span>
                  <div className="flex space-x-4 mt-2">
                    {["male", "female", "other"].map((g) => (
                      <label key={g} className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="gender"
                          value={g}
                          checked={editData.gender === g}
                          onChange={(e) =>
                            setEditData({ ...editData, gender: e.target.value })
                          }
                          className="text-orange-500 focus:ring-orange-500"
                        />
                        <span className="text-sm capitalize text-orange-800">
                          {g}
                        </span>
                      </label>
                    ))}
                  </div>
                </div> */}
                <EditInput
                  label="NID"
                  value={editData.nid}
                  onChange={(e) =>
                    setEditData({ ...editData, nid: e.target.value })
                  }
                  placeholder="Enter NID"
                />
                <EditInput
                  label="Salary"
                  value={editData.salary_amount}
                  onChange={(e) =>
                    setEditData({ ...editData, salary_amount: e.target.value })
                  }
                  type="number"
                  placeholder="Enter salary amount"
                />
                <EditInput
                  label="TA-DA Limit"
                  value={editData.tada_limit}
                  onChange={(e) =>
                    setEditData({ ...editData, tada_limit: e.target.value })
                  }
                  type="number"
                  placeholder="Enter TA-DA limit"
                />
              </>
            ) : (
              <>

                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Designation
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser?.designation || "N/A"}
                  </p>
                </div>

                {/* {currUser.dob && (
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Date of Birth
                    </span>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-orange-600" />
                      <p className="text-orange-800 font-medium">
                        {formatDate(currUser.dob)}
                      </p>
                    </div>
                  </div>
                )} */}
                {/* {currUser.gender && (
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Gender
                    </span>
                    <p className="text-orange-800 font-medium capitalize">
                      {currUser.gender}
                    </p>
                  </div>
                )} */}

                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    NID
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser?.nid || "N/A"}
                  </p>
                </div>


                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Salary
                  </span>
                  <p className="text-orange-800 font-medium">
                    {formatCurrency(currUser.salary_amount?.toString() || "N/A")}
                  </p>
                </div>


                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    TADA Limit
                  </span>
                  <p className="text-orange-800 font-medium">
                    {formatCurrency(currUser.tada?.tada_limit?.toString() || "N/A")}
                  </p>
                </div>

              </>
            )}
          </div>
        </div>

        {/* Address Information */}

        <div
          className={`bg-white/70 rounded-xl p-5 border border-orange-200 ${isEditing && ""
            }`}
        >
          <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Address Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isEditing ? (
              <>
                <EditInput
                  label="Street Address"
                  value={editData.street_address}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      street_address: e.target.value,
                    })
                  }
                  placeholder="Enter street address"
                />
                <EditInput
                  label="City"
                  value={editData.city}
                  onChange={(e) =>
                    setEditData({ ...editData, city: e.target.value })
                  }
                  placeholder="Enter city"
                />
                <EditInput
                  label="Thana"
                  value={editData.thana}
                  onChange={(e) =>
                    setEditData({ ...editData, thana: e.target.value })
                  }
                  placeholder="Enter thana"
                />
                <EditInput
                  label="District"
                  value={editData.district}
                  onChange={(e) =>
                    setEditData({ ...editData, district: e.target.value })
                  }
                  placeholder="Enter district"
                />
                <EditInput
                  label="Division"
                  value={editData.division}
                  onChange={(e) =>
                    setEditData({ ...editData, division: e.target.value })
                  }
                  placeholder="Enter division"
                />
                <EditInput
                  label="Post Code"
                  value={editData.post_code}
                  onChange={(e) =>
                    setEditData({ ...editData, post_code: e.target.value })
                  }
                  placeholder="Enter post code"
                />
                {/* <EditInput
                  label="Country"
                  value={editData.country}
                  onChange={(e) =>
                    setEditData({ ...editData, country: e.target.value })
                  }
                  placeholder="Enter country"
                /> */}
              </>
            ) : (
              <>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Street Address
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser.street_address ? currUser.street_address : "N/A"}
                  </p>
                </div>

                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    City
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser.city ? currUser.city : "N/A"}
                  </p>
                </div>

                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Thana
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser.thana ? currUser.thana : "N/A"}
                  </p>
                </div>

                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    District
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser.district ? currUser.district : "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Division
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser.division ? currUser.division : "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Post Code
                  </span>
                  <p className="text-orange-800 font-medium">
                    {currUser.post_code ? currUser.post_code : "N/A"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* TA-DA History Section */}
        {currUser.tada?.tada_current_month && currUser.tada.tada_current_month.length > 0 && (
          <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-orange-800 flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>TA-DA History (Current Month)</span>
              </h3>
              <Button variant="secondary" size="sm" asChild>
                <Link href={`/reports/expense-report/employee?employeeid=${id}`}>
                  See All
                </Link>
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-orange-50 text-orange-800 font-semibold">
                  <tr>
                    <th className="px-4 py-2 rounded-tl-lg">Date</th>
                    <th className="px-4 py-2">Description</th>
                    <th className="px-4 py-2 text-right">Amount</th>
                    <th className="px-4 py-2 text-center rounded-tr-lg">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-100">
                  {currUser.tada.tada_current_month.map((expense: any) => (
                    <tr key={expense.id} className="hover:bg-orange-50/50 transition-colors">
                      <td className="px-4 py-2 text-gray-700">{formatDate(expense.expense_date)}</td>
                      <td className="px-4 py-2 text-gray-700">{expense.description}</td>
                      <td className="px-4 py-2 text-right font-medium text-gray-900">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="px-4 py-2 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold capitalize ${expense.status === 'paid' ? 'bg-green-100 text-green-800' :
                          expense.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                          {expense.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-orange-100 font-bold text-orange-900">
                  <tr>
                    <td colSpan={2} className="px-4 py-2 text-right">Total</td>
                    <td className="px-4 py-2 text-right">
                      {formatCurrency(
                        currUser.tada.tada_current_month.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0)
                      )}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {/* Salary Information Section */}
        <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-orange-800 flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Salary Information</span>
            </h3>
            <div className="flex items-center gap-2">
              {selectedMonth && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedMonth("")}
                  className="text-xs"
                >
                  Clear Filter
                </Button>
              )}
              <Button
                variant={selectedMonth ? "default" : "outline"}
                size="sm"
                onClick={() => setIsMonthModalOpen(true)}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                {selectedMonth ? (
                  <span className="text-xs">
                    {new Date(selectedMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                ) : (
                  <span className="text-xs">Filter by Month</span>
                )}
              </Button>
            </div>
          </div>

          {salaryLoading ? (
            <div className="flex items-center justify-center min-h-[100px]">
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading salary info...</span>
              </div>
            </div>
          ) : salaryError ? (
            <div className="p-4 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
              {salaryError}
            </div>
          ) : salaries.length === 0 ? (
            <div className="p-6 rounded-lg bg-gray-50 border border-gray-100 text-center text-sm text-gray-500">
              No salary records found.
            </div>
          ) : (
            <>
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-700">
                        <th className="px-3 py-2 text-right font-semibold border-b">
                          Basic Salary
                        </th>
                        <th className="px-3 py-2 text-right font-semibold border-b">
                          Bonus
                        </th>
                        <th className="px-3 py-2 text-right font-semibold border-b">
                          Sales Commission
                        </th>
                        <th className="px-3 py-2 text-right font-semibold border-b">
                          Incentive
                        </th>
                        <th className="px-3 py-2 text-right font-semibold border-b">
                          Gross Salary
                        </th>
                        <th className="px-3 py-2 text-right font-semibold border-b">
                          Deduction
                        </th>
                        <th className="px-3 py-2 text-right font-semibold border-b">
                          Payable
                        </th>
                        <th className="px-3 py-2 text-center font-semibold border-b">
                          Status
                        </th>
                        <th className="px-3 py-2 text-center font-semibold border-b">
                          Approved
                        </th>
                        <th className="px-3 py-2 text-left font-semibold border-b">
                          Issue Date
                        </th>
                        <th className="px-3 py-2 text-center font-semibold border-b">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {salaries.map((salary) => (
                        <tr
                          key={salary.id}
                          className="border-b last:border-b-0 hover:bg-orange-50/40"
                        >
                          <td className="px-3 py-2 text-gray-800 text-right whitespace-nowrap">
                            {formatCurrency(parseFloat(salary.basic_salary))}
                          </td>
                          <td className="px-3 py-2 text-gray-800 text-right whitespace-nowrap">
                            {formatCurrency(parseFloat(salary.bonus))}
                          </td>
                          <td className="px-3 py-2 text-gray-800 text-right whitespace-nowrap">
                            {formatCurrency(parseFloat(salary.sales_commission))}
                          </td>
                          <td className="px-3 py-2 text-gray-800 text-right whitespace-nowrap">
                            {formatCurrency(parseFloat(salary.incentive))}
                          </td>
                          <td className="px-3 py-2 text-gray-800 text-right whitespace-nowrap font-medium">
                            {formatCurrency(parseFloat(salary.gross_salary))}
                          </td>
                          <td className="px-3 py-2 text-red-600 text-right whitespace-nowrap">
                            {formatCurrency(parseFloat(salary.deduct_amount))}
                          </td>
                          <td className="px-3 py-2 text-emerald-600 text-right whitespace-nowrap font-semibold">
                            {formatCurrency(parseFloat(salary.payable_salary))}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <span
                              className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${salary.status === "paid"
                                ? "bg-emerald-100 text-emerald-700"
                                : salary.status === "pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-700"
                                }`}
                            >
                              {salary.status}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <span
                              className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${salary.is_approved === "yes"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-orange-100 text-orange-700"
                                }`}
                            >
                              {salary.is_approved === "yes" ? "Yes" : "No"}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-gray-800 whitespace-nowrap">
                            {salary.issue_date}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <button
                              onClick={() => handleViewTransactions(salary)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-600 text-white text-xs hover:bg-orange-500 transition"
                              title="View Transactions"
                            >
                              <Eye className="w-3 h-3" />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              <CustomPagination
                totalPages={Math.ceil(total / perPage)}
                page={page}
                setPage={setPage}
                totalData={total}
              />
            </>
          )}
        </div>

        {/* Transaction Modal */}
        {selectedSalary && (
          <TransactionModal
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            transactions={selectedSalary.transactions}
            employeeName={selectedSalary.employee.name}
          />
        )}

        {/* Month Select Modal */}
        <MonthSelectModal
          open={isMonthModalOpen}
          onOpenChange={setIsMonthModalOpen}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          onSuccess={() => {
            // Month is already set by setSelectedMonth
            // The useGetSalaries hook will automatically refetch with the new month
          }}
        />

        {/* Target For Salesman Section */}
        {currUser.user_type === "sales" && <SalesManTarget user={currUser} onUpdate={setCurrUser} />}


        {/* Department Section */}
        <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
          <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Department</span>
          </h3>

          {isEditing ? (
            <>
              <span className="text-sm font-semibold text-orange-600">
                Select Department
              </span>

              <select
                value={editData.department_id || ""}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    department_id: Number(e.target.value),
                  })
                }
                className="w-full md:w-1/2 mt-2 px-3 py-2 border-2 border-orange-200 rounded-lg 
          bg-white/70 focus:ring-4 focus:ring-orange-100 focus:border-orange-500"
              >
                <option value="">-- Select --</option>
                {departments && departments.length > 0 ? (
                  departments.map((dep: any) => (
                    <option key={dep.id} value={dep.id}>
                      {dep.name}
                    </option>
                  ))
                ) : (
                  <option disabled>No departments found</option>
                )}
              </select>
            </>
          ) : (
            <div>
              <span className="text-sm font-semibold text-orange-600">
                Department
              </span>
              <p className="text-orange-800 font-medium">
                {currUser.departments && currUser.departments.length > 0
                  ? currUser.departments[0].name
                  : "No department added"}
              </p>
            </div>
          )}
        </div>

        {/* Roles */}
        {isEditing ? (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-orange-600">Role</span>
            <select
              value={editData.role}
              className="w-full md:w-1/2 mt-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all duration-200 bg-white/70 hover:bg-white placeholder-orange-400"
              onChange={(e) =>
                setEditData({ ...editData, role: e.target.value })
              }
            >
              {roleNames.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <>
            {currUser.roles && currUser.roles.length > 0 && (
              <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
                <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Roles & Permissions</span>
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {currUser.roles.map((role, index) => (
                    <div key={index}>
                      <span className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-full text-sm font-semibold shadow-md">
                        {role.name}
                      </span>
                      <div className="mt-6">
                        {renderGroupedPermissions(role.permissions as [])}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* User Type */}
        {isEditing && (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-orange-600">User Type</span>
            <select
              value={editData.user_type || "staff"}
              className="w-full md:w-1/2 mt-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all duration-200 bg-white/70 hover:bg-white placeholder-orange-400"
              onChange={(e) =>
                setEditData({ ...editData, user_type: e.target.value })
              }
            >
              <option value="sales">Sales Person</option>
              <option value="staff">Staff</option>
            </select>
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-4 border-t border-orange-200">
          <p className="text-sm text-orange-600">
            Member since {formatDate(currUser.created_at)}
          </p>
        </div>

        {/* Action Buttons */}
        {editStaff && (
          <div className="flex justify-center pt-4">
            {isEditing ? (
              <div className="flex gap-4">
                <button
                  onClick={handleCancel}
                  className="flex items-center space-x-2 px-6 py-3 border-2 border-orange-300 text-orange-700 bg-white rounded-xl hover:bg-orange-50 hover:border-orange-400 hover:text-orange-800 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 hover:from-orange-600 hover:via-orange-700 hover:to-orange-800 disabled:from-orange-400 disabled:via-orange-500 disabled:to-orange-600 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl flex items-center space-x-2 transition-all duration-200 font-bold shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{loading ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleEdit}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 hover:from-orange-600 hover:via-orange-700 hover:to-orange-800 text-white px-8 py-3 rounded-xl font-bold shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
            )}
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 text-red-800 px-4 py-3 rounded-xl flex items-center space-x-3 shadow-md">
            <svg
              className="w-5 h-5 flex-shrink-0 text-red-600"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadStaff;



const SalesManTarget = ({ user, onUpdate }: { user: User; onUpdate?: (user: User) => void }) => {
  const [editingTargetId, setEditingTargetId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<{
    target_quantity: number;
    commission_type: "fixed" | "percent";
    commission_value: string;
  }>({
    target_quantity: 0,
    commission_type: "fixed",
    commission_value: "0",
  });

  if (!user.sale_targets || user.sale_targets.length === 0) {
    return (
      <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
        <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
          <Target className="h-5 w-5" />
          <span>Sales Targets</span>
        </h3>
        <div className="text-center py-8 text-gray-500">
          <Target className="h-12 w-12 mx-auto mb-2 text-gray-300" />
          <p>No sales targets assigned</p>
        </div>
      </div>
    );
  }
  const { token } = useSelector((state: RootState) => state.user)
  const handleEdit = (target: any) => {
    setEditingTargetId(target.id);
    setEditData({
      ...target,
      target_quantity: target.target_quantity,
      commission_type: target.commission_type,
      commission_value: target.commission_value,
    });
  };

  const handleCancel = () => {
    setEditingTargetId(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(SALES_TARGET_API + `/${editingTargetId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update sales target");
      }

      // Update the user's sale_targets with the new data
      const updatedTargets = user.sale_targets.map((target) =>
        target.id === editingTargetId ? result.data : target
      );

      // Update the user object with new targets
      const updatedUser = { ...user, sale_targets: updatedTargets };

      // Call the onUpdate callback to update parent state
      if (onUpdate) {
        onUpdate(updatedUser);
      }

      setEditingTargetId(null);

      // Show success toast
      Swal.fire({
        icon: "success",
        title: "Success!",
        text: result.message || "Sales target updated successfully",
        timer: 3000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error updating sales target:", error);

      // Show error toast
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error instanceof Error ? error.message : "Failed to update sales target",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
      <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
        <Target className="h-5 w-5" />
        <span>Sales Targets</span>
      </h3>
      <div className="space-y-4">
        {user.sale_targets.map((target) => {
          const isEditing = editingTargetId === target.id;

          return (
            <div
              key={target.id}
              className="bg-gradient-to-br from-orange-50 to-white border border-orange-200 rounded-lg p-4 shadow-sm"
            >
              <div className="flex gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-[7]">
                  {/* Product Grade */}
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Product Grade
                    </span>
                    <p className="text-orange-800 font-medium capitalize">
                      {target.product_grade}
                    </p>
                  </div>

                  {/* Target Date */}
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Target Month
                    </span>
                    <p className="text-orange-800 font-medium">
                      {new Date(target.target_date).toLocaleDateString("en-US", {
                        month: "long",
                      })}
                    </p>
                  </div>

                  {/* Target Quantity */}
                  <div>
                    {isEditing ? (
                      <CustomInput
                        label="Target Quantity"
                        type="number"
                        value={editData.target_quantity.toString()}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            target_quantity: Number(e.target.value),
                          })
                        }
                      />
                    ) : (
                      <>
                        <span className="text-sm font-semibold text-orange-600">
                          Target Quantity
                        </span>
                        <p className="text-orange-800 font-medium">
                          {target.target_quantity}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Total Achieved */}
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Total Achieved
                    </span>
                    <p className="text-orange-800 font-medium">
                      {Number(target.total_achieved)}
                    </p>
                  </div>

                  {/* Commission */}
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Commission
                    </span>
                    <p className="text-orange-800 font-medium">
                      {formatCurrency(
                        target.target_success_commission
                          ? target.target_success_commission
                          : 0
                      )}
                    </p>
                  </div>

                  {/* Commission Type */}
                  <div>
                    {isEditing ? (
                      <CustomBasicSelect
                        label="Commission Type"
                        data={[
                          { value: "fixed", label: "Fixed" },
                          { value: "percent", label: "Percent" },
                        ]}
                        value={editData.commission_type}
                        onChange={(value) =>
                          setEditData({
                            ...editData,
                            commission_type: value as "fixed" | "percent",
                          })
                        }
                      />
                    ) : (
                      <>
                        <span className="text-sm font-semibold text-orange-600">
                          Commission Type
                        </span>
                        <p className="text-orange-800 font-medium capitalize">
                          {target.commission_type}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Commission Value */}
                  <div>
                    {isEditing ? (
                      <CustomInput
                        label="Commission Value"
                        type="number"
                        value={editData.commission_value}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            commission_value: e.target.value,
                          })
                        }
                      />
                    ) : (
                      <>
                        <span className="text-sm font-semibold text-orange-600">
                          Commission Value
                        </span>
                        <p className="text-orange-800 font-medium">
                          {target.commission_type === "percent"
                            ? `${target.commission_value}%`
                            : formatCurrency(target.commission_value)}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Status */}
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Status
                    </span>
                    <p className="text-orange-800 font-medium">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${target.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-green-100 text-green-800"
                          }`}
                      >
                        {target.status.toUpperCase()}
                      </span>
                    </p>
                  </div>

                  {/* Remarks */}
                  {target.remarks && (
                    <div className="md:col-span-2 lg:col-span-3">
                      <span className="text-sm font-semibold text-orange-600">
                        Remarks
                      </span>
                      <p className="text-orange-800 font-medium">
                        {target.remarks}
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex-[1] flex flex-col gap-2">
                  {isEditing ? (
                    <>
                      <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          "Save"
                        )}
                      </Button>
                      <Button
                        onClick={handleCancel}
                        disabled={isSaving}
                        variant="outline"
                        className="border-orange-300 text-orange-700 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button onClick={() => handleEdit(target)}>
                      Edit Target
                    </Button>
                  )}
                </div>
              </div>

              {/* Progress Bar - Hidden when editing */}
              {!isEditing && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-orange-600 font-semibold">
                      Progress
                    </span>
                    <span className="text-orange-800 font-medium">
                      {Number(target.total_achieved)} / {target.target_quantity} (
                      {(
                        (Number(target.total_achieved) /
                          Number(target.target_quantity)) *
                        100
                      ).toFixed(2)}
                      %)
                    </span>
                  </div>
                  <div className="w-full bg-orange-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-orange-500 to-orange-600 h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          (Number(target.total_achieved) /
                            Number(target.target_quantity)) *
                          100,
                          100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};