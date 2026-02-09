"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Calendar,
  DollarSign,
  User,
  CheckCircle,
  Clock,
  ArrowLeft,
  Edit,
  Save,
  X,
} from "lucide-react";
import { Expense, ExpenseItem } from "@/hooks/expenses/useExpenses";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { COMPANY_EXPENSES_API } from "@/api/api";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { formatDate, generateInvoiceNumber } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import FileUpload from "../shared/custom/FileUpload";
import Swal from "sweetalert2";
import { Button } from "../ui/button";
import { useExpenseType } from "@/hooks/expenses/useExpenseType";
import { useStaff } from "@/hooks/human-resource/useStaff";

interface ApiResponse {
  success: boolean;
  data: ExpenseItem;
}

interface Employee {
  id: number;
  name: string;
  email: string;
}

export default function ExpenseDetails({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token } = useSelector((state: RootState) => state.user);
  const [isEditMode, setIsEditMode] = useState(false);
  const {
    data: expenseTypes,
    loading: expenseTypeLoading,
    refetch,
  } = useExpenseType({
    hasPermission: true && isEditMode,
  });
  const [expense, setExpense] = useState<ExpenseItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attachment, setAttachment] = useState<File | string>("");

  const [formData, setFormData] = useState({
    expense_type: null as Expense | null,
    description: "",
    amount: "",
    invoice_number: "",
    expense_date: "",
    employee_id: "",
  });

  const {
    data: employees,
    loading: employeeLoading,
    refetch: refetchEmployees,
  } = useStaff({ hasPermission: true });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Check URL parameter for edit mode
  useEffect(() => {
    const isEditParam = searchParams.get("isEdit") === "true";
    setIsEditMode(isEditParam);
  }, [searchParams]);

  useEffect(() => {
    fetchExpense();
  }, []);

  // Update form data when expense is loaded or edit mode changes
  useEffect(() => {
    if (expense && isEditMode) {
      setFormData({
        expense_type: expense.expense_type,
        description: expense.description,
        amount: expense.amount.toString(),
        invoice_number: expense.invoice_number ?? "",
        expense_date: expense.expense_date,
        employee_id: expense.employee?.id?.toString() || "",
      });
      setAttachment(expense.attachment || "");
      refetch();
    }
  }, [expense, isEditMode]);

  const fetchExpense = async () => {
    try {
      const response = await fetch(COMPANY_EXPENSES_API + `/${id}`, {
        method: "GET",
        headers: {
          "content-type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const result: ApiResponse = await response.json();
      if (result.success) {
        setExpense(result.data);
      }
    } catch (error) {
      console.error("Error fetching expense:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    console.log({ name, value });
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.expense_type)
      newErrors.expense_type = "Expense type is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";
    if (!formData.amount || parseFloat(formData.amount) <= 0)
      newErrors.amount = "Valid amount is required";
    if (!formData.invoice_number.trim())
      newErrors.invoice_number = "Invoice number is required";
    if (!formData.expense_date)
      newErrors.expense_date = "Expense date is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);

    try {
      const submitData = new FormData();
      submitData.append("expense_date", formData.expense_date);
      submitData.append(
        "expense_type_id",
        formData.expense_type?.id?.toString() || ""
      );
      submitData.append("amount", formData.amount);
      submitData.append("invoice_number", formData.invoice_number);
      submitData.append("description", formData.description);

      if (formData.employee_id) {
        submitData.append("employee_id", formData.employee_id);
      }

      if (attachment && typeof attachment !== "string") {
        submitData.append("attachment", attachment);
      }

      const response = await fetch(`${COMPANY_EXPENSES_API}/${id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: submitData,
      });

      const result = await response.json();
      if (result.success) {
        setExpense(result.data);
        setIsEditMode(false);
        router.push(`/expenses/regular-expenses/${id}`);

        Swal.fire({
          icon: "success",
          title: "Success",
          text: "Expense updated successfully",
        });
      } else {
        setErrors({ submit: result.message || "Failed to update expense" });
      }
    } catch (error) {
      setErrors({ submit: "An error occurred. Please try again." });
      console.error("Error updating expense:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditMode(false);
    router.push(`/expenses/regular-expenses/${id}`);
    if (expense) {
      setFormData({
        expense_type: expense.expense_type,
        description: expense.description,
        amount: expense.amount.toString(),
        invoice_number: expense.invoice_number,
        expense_date: expense.expense_date,
        employee_id: expense.employee?.id?.toString() || "",
      });
      setAttachment(expense.attachment || "");
    }
    setErrors({});
  };

  const toggleEditMode = () => {
    if (isEditMode) {
      handleCancel();
    } else {
      setIsEditMode(true);
      router.push(`/expenses/regular-expenses/${id}?isEdit=true`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-orange-600 text-lg font-medium">
          Loading expense details...
        </div>
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-orange-600 text-lg font-medium">
            No expense data available
          </p>
          <button
            onClick={() => router.back()}
            className="mt-4 text-orange-700 hover:text-orange-900 underline"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="">
        <div className="bg-white rounded-lg shadow-sm border border-orange-200 overflow-hidden">
          {/* Header */}
          <div className="bg-orange-100 px-6 py-5 border-b border-orange-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <button
                  onClick={() => router.push("/expenses/regular-expenses")}
                  className="text-orange-700 hover:text-orange-600 font-medium inline-flex items-center transition-colors group mb-2"
                >
                  <ArrowLeft className="mr-2 h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                  <span className="text-base">Back to expenses</span>
                </button>
                <h1 className="text-2xl font-semibold text-orange-900">
                  {isEditMode ? "Edit Expense" : "Expense Details"}
                </h1>
                <p className="text-sm text-orange-700 mt-1">
                  Invoice #{expense.invoice_number}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {!isEditMode ? (
                  <>
                    <div
                      className={`px-4 py-2 rounded-full text-sm font-medium ${expense.status === "paid"
                          ? "bg-orange-200 text-orange-800"
                          : "bg-orange-300 text-orange-900"
                        }`}
                    >
                      {expense.status === "paid" ? (
                        <span className="flex items-center gap-1">
                          <CheckCircle size={16} />
                          Paid
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Clock size={16} />
                          Pending
                        </span>
                      )}
                    </div>
                    <button
                      onClick={toggleEditMode}
                      className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                    >
                      <Edit size={16} />
                      Edit
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleCancel}
                      disabled={saving}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium disabled:bg-orange-300"
                    >
                      <Save size={16} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6 space-y-6">
            {isEditMode ? (
              /* Edit Form */
              <>
                {/* Expense Type */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Expense Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="expense_type"
                    value={formData.expense_type?.id}
                    onChange={(e) => {
                      const id = e.target.value;
                      const selectedType =
                        expenseTypes?.find((item) => item.id === Number(id)) ||
                        null;
                      setFormData((prev) => ({
                        ...prev,
                        expense_type: selectedType,
                      }));
                    }}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all ${errors.expense_type ? "border-red-500" : "border-gray-300"
                      }`}
                  >
                    <option value="">Select expense type</option>
                    {expenseTypes?.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                  {errors.expense_type && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.expense_type}
                    </p>
                  )}
                </div>

                {/* Invoice Number & Amount */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Invoice Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="invoice_number"
                        value={formData.invoice_number}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all ${errors.invoice_number
                            ? "border-red-500"
                            : "border-gray-300"
                          }`}
                      />
                      <button
                        className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            invoice_number: generateInvoiceNumber(),
                          }));
                        }}
                      >
                        Generate
                      </button>
                    </div>
                    {errors.invoice_number && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.invoice_number}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Amount <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all ${errors.amount ? "border-red-500" : "border-gray-300"
                        }`}
                    />
                    {errors.amount && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.amount}
                      </p>
                    )}
                  </div>
                </div>

                {/* Expense Date */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Expense Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="expense_date"
                    value={formData.expense_date}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all ${errors.expense_date ? "border-red-500" : "border-gray-300"
                      }`}
                  />
                  {errors.expense_date && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.expense_date}
                    </p>
                  )}
                </div>

                {/* Employee (Optional) */}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Employee{" "}
                    <span className="text-gray-400 text-xs">(Optional)</span>
                  </label>
                  <select
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                  >
                    <option value="">Select employee (optional)</option>
                    {employees?.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name} - {employee.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  {/* Description */}
                  <div className="">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all resize-none ${errors.description
                          ? "border-red-500"
                          : "border-gray-300"
                        }`}
                    />
                    {errors.description && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.description}
                      </p>
                    )}
                  </div>

                  {/* Attachment */}
                  <div className=" ">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Attachment{" "}
                      <span className="text-gray-400 text-xs">(Optional)</span>
                    </label>
                    {typeof attachment === "string" && attachment ? (
                      <div className="relative w-fit">
                        <img
                          src={attachment}
                          alt="Expense attachment"
                          className="w-full max-w-md h-64 object-cover rounded-lg border-2 border-orange-200 hover:border-orange-400 transition-colors shadow-sm"
                        />
                        <Button
                          onClick={() => setAttachment("")}
                          variant={"destructive"}
                          size={"icon"}
                          className="absolute top-1 right-1 cursor-pointer"
                        >
                          X
                        </Button>
                      </div>
                    ) : (
                      <FileUpload
                        onChange={(e) => setAttachment(e)}
                        file={attachment === null ? "" : attachment}
                      />
                    )}
                  </div>
                </div>
                {/* Submit Error */}
                {errors.submit && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-red-600 text-sm">{errors.submit}</p>
                  </div>
                )}
              </>
            ) : (
              /* View Mode */
              <>
                {/* Amount & Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-orange-50 p-5 rounded-lg border border-orange-200">
                    <div className="flex items-center gap-3 text-orange-700 mb-2">
                      <DollarSign size={20} />
                      <span className="text-sm font-medium">Amount</span>
                    </div>
                    <p className="text-3xl font-bold text-orange-900">
                      {formatCurrency(expense.amount.toString())}
                    </p>
                  </div>

                  <div className="bg-orange-50 p-5 rounded-lg border border-orange-200">
                    <div className="flex items-center gap-3 text-orange-700 mb-2">
                      <FileText size={20} />
                      <span className="text-sm font-medium">Expense Type</span>
                    </div>
                    <p className="text-2xl font-semibold text-orange-900">
                      {expense.expense_type.name}
                    </p>
                  </div>
                </div>

                {/* Date & Description */}
                <div className="space-y-4">
                  <div className="border-b border-orange-200 pb-4">
                    <div className="flex items-center gap-3 text-orange-700 mb-2">
                      <Calendar size={18} />
                      <span className="text-sm font-medium">Expense Date</span>
                    </div>
                    <p className="text-lg text-orange-900">
                      {formatDate(expense.expense_date)}
                    </p>
                  </div>

                  <div className="border-b border-orange-200 pb-4">
                    <h3 className="text-sm font-medium text-orange-700 mb-2">
                      Description
                    </h3>
                    <p className="text-orange-900">{expense.description}</p>
                  </div>
                </div>

                {/* People Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-orange-50 p-5 rounded-lg border border-orange-200">
                    <div className="flex items-center gap-2 text-orange-700 mb-3">
                      <User size={18} />
                      <span className="text-sm font-medium">Created By</span>
                    </div>
                    <p className="font-semibold text-orange-900">
                      {expense.creator.name}
                    </p>
                    <p className="text-sm text-orange-700">
                      {expense.creator.email}
                    </p>
                  </div>

                  {expense.approver && (
                    <div className="bg-orange-50 p-5 rounded-lg border border-orange-200">
                      <div className="flex items-center gap-2 text-orange-700 mb-3">
                        <User size={18} />
                        <span className="text-sm font-medium">Approved By</span>
                      </div>
                      <p className="font-semibold text-orange-900">
                        {expense.approver.name}
                      </p>
                      <p className="text-sm text-orange-700">
                        {expense.approver.email}
                      </p>
                    </div>
                  )}

                  {expense.employee && (
                    <div className="bg-orange-50 p-5 rounded-lg border border-orange-200">
                      <div className="flex items-center gap-2 text-orange-700 mb-3">
                        <User size={18} />
                        <span className="text-sm font-medium">Employee</span>
                      </div>
                      <p className="font-semibold text-orange-900">
                        {expense.employee.name}
                      </p>
                      <p className="text-sm text-orange-700">
                        {expense.employee.email}
                      </p>
                    </div>
                  )}
                </div>

                {/* Attachment */}
                {expense.attachment && (
                  <div className="border-t border-orange-200 pt-4">
                    <h3 className="text-sm font-medium text-orange-700 mb-3">
                      Attachment
                    </h3>
                    <a
                      href={expense.attachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block"
                    >
                      <img
                        src={expense.attachment}
                        alt="Expense attachment"
                        className="w-full max-w-md h-64 object-cover rounded-lg border-2 border-orange-200 hover:border-orange-400 transition-colors shadow-sm"
                      />
                    </a>
                  </div>
                )}

                {/* Timestamps */}
                <div className="border-t border-orange-200 pt-4 text-sm text-orange-700">
                  <div className="flex justify-between">
                    <span>Created: {formatDate(expense.created_at)}</span>
                    <span>Updated: {formatDate(expense.updated_at)}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
