// "use client";
// import React, { Dispatch, SetStateAction, useState, useEffect } from "react";
// import {
//   AlertDialog,
//   AlertDialogContent,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogCancel,
// } from "@/components/ui/alert-dialog";
// import { FileText, Upload, X } from "lucide-react";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { COMPANY_EXPENSES_API } from "@/api/api";
// import { ExpenseItem } from "@/hooks/expenses/useExpenses";
// import Swal from "sweetalert2";
// import FileUpload from "../shared/custom/FileUpload";
// import CustomBasicSelect from "../shared/custom/CustomBasicSelect";
// import CustomInput from "../shared/custom/CustomInput";
// import { Textarea } from "../ui/textarea";
// import { IStaff } from "@/hooks/human-resource/useStaff";
// import { useInfiniteExpenseTypes } from "@/hooks/expenses/useInfiniteExpenseType";
// import CustomSelect from "../shared/custom/CustomSelect";

// interface ExpenseModalProps {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSuccess?: () => void;
//   employees?: IStaff[] | null;
//   setData: Dispatch<SetStateAction<ExpenseItem[] | null>>;
//   editData?: ExpenseItem | null;
//   isEdit?: boolean;
//   isTada?: boolean;
// }

// export default function ExpenseModal({
//   open,
//   onOpenChange,
//   onSuccess,
//   employees = [],
//   setData,
//   editData = null,
//   isEdit = true,
//   isTada = false,
// }: ExpenseModalProps) {
//   const { token } = useSelector((state: RootState) => state.user);
//   const {
//     expenseTypes,
//     loading: expenseTypeLoading,
//     hasMore,
//     loadMore,
//     setSearch,
//   } = useInfiniteExpenseTypes({
//     hasPermission: true,
//   });
//   console.log({ editData });
//   const [loading, setLoading] = useState(false);
//   const [attachment, setAttachment] = useState<File | string>("");
//   const [formData, setFormData] = useState({
//     expense_type: 0 as number,
//     description: "",
//     amount: "",
//     // invoice_number: generateInvoiceNumber(),
//     expense_date: "",
//     employee_id: "",
//   });

//   const [errors, setErrors] = useState<Record<string, string>>({});

//   // Populate form when editing
//   useEffect(() => {
//     if (isEdit && editData) {
//       setFormData({
//         expense_type: editData.expense_type.id,
//         description: editData.description,
//         amount: editData.amount.toString(),
//         // invoice_number: editData.invoice_number,
//         expense_date: editData.expense_date,
//         employee_id: editData.employee?.id?.toString() || "",
//       });
//       setAttachment(editData.attachment || "");
//     } else {
//       // Reset form for add mode
//       setFormData({
//         expense_type: isTada
//           ? expenseTypes?.find((t) => t.slug === "tada" || t.name === "TA/DA")
//               ?.id || 0
//           : 0,
//         description: "",
//         amount: "",
//         // invoice_number: generateInvoiceNumber(),
//         expense_date: "",
//         employee_id: "",
//       });
//       setAttachment("");
//     }
//   }, [isEdit, editData, open, isTada, expenseTypes]);

//   const handleInputChange = (
//     e: React.ChangeEvent<
//       HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
//     >,
//   ) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//     if (errors[name]) {
//       setErrors((prev) => ({ ...prev, [name]: "" }));
//     }
//   };

//   const validateForm = () => {
//     const newErrors: Record<string, string> = {};

//     if (!formData.expense_type)
//       newErrors.expense_type = "Expense type is required";
//     // if (!formData.description.trim())
//     //   newErrors.description = "Description is required";
//     if (!formData.amount || parseFloat(formData.amount) <= 0)
//       newErrors.amount = "Valid amount is required";
//     // if (!formData.invoice_number.trim())
//     //   newErrors.invoice_number = "Invoice number is required";
//     if (!formData.expense_date)
//       newErrors.expense_date = "Expense date is required";

//     if (isTada && !formData.employee_id) {
//       newErrors.employee_id = "Employee is required for TA-DA";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async () => {
//     if (!validateForm()) return;

//     setLoading(true);

//     try {
//       const submitData = new FormData();
//       submitData.append("expense_date", formData.expense_date);
//       submitData.append("expense_type_id", formData.expense_type.toString());
//       submitData.append("amount", formData.amount);
//       // submitData.append("invoice_number", formData.invoice_number);
//       submitData.append("description", formData.description);

//       if (formData.employee_id) {
//         submitData.append("employee_id", formData.employee_id);
//       }

//       // Only append attachment if it's a new file (File object)
//       if (attachment && typeof attachment !== "string") {
//         submitData.append("attachment", attachment);
//       }

//       const url =
//         isEdit && editData
//           ? `${COMPANY_EXPENSES_API}/${editData.id}`
//           : COMPANY_EXPENSES_API;

//       const response = await fetch(url, {
//         method: isEdit ? "POST" : "POST", // Laravel handles PUT via POST with _method
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         body: submitData,
//       });

//       const result = await response.json();

//       if (result.success) {
//         // Reset form
//         setFormData({
//           expense_type: 0,
//           description: "",
//           amount: "",
//           // invoice_number: "",
//           expense_date: "",
//           employee_id: "",
//         });
//         setAttachment("");
//         onOpenChange(false);

//         if (isEdit) {
//           // Update existing item in the list
//           setData((prev) =>
//             prev
//               ? prev.map((item) =>
//                   item.id === editData?.id ? result.data : item,
//                 )
//               : [result.data],
//           );
//         } else {
//           // Add new item to the list
//           setData((prev) => [result.data, ...(prev || [])]);
//         }

//         Swal.fire({
//           icon: "success",
//           title: "Success",
//           text:
//             result.message ||
//             `Expense ${isEdit ? "updated" : "added"} successfully`,
//         });

//         onSuccess?.();
//       } else {
//         setErrors({
//           submit:
//             result.message ||
//             `Failed to ${isEdit ? "update" : "create"} expense`,
//         });
//       }
//     } catch (error) {
//       setErrors({ submit: "An error occurred. Please try again." });
//       console.error(
//         `Error ${isEdit ? "updating" : "creating"} expense:`,
//         error,
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const selectedEmployee = employees?.find(
//     (e) => e.id.toString() === formData.employee_id,
//   );

//   return (
//     <AlertDialog open={open} onOpenChange={onOpenChange}>
//       <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
//         <AlertDialogHeader>
//           <AlertDialogTitle className="text-2xl font-bold text-orange-600 flex items-center gap-2">
//             <FileText size={24} />
//             {isEdit
//               ? "Edit Expense"
//               : isTada
//                 ? "Add TA-DA"
//                 : "Create New Expense"}
//           </AlertDialogTitle>
//           <AlertDialogDescription className="text-gray-600">
//             {isEdit
//               ? "Update the expense details below"
//               : "Fill in the details below to create a new expense record"}
//           </AlertDialogDescription>
//         </AlertDialogHeader>

//         <div className="space-y-5 mt-4">
//           {isTada && (
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Select Employee <span className="text-red-500">*</span>
//               </label>
//               <CustomBasicSelect
//                 data={
//                   employees
//                     ? employees.map((item) => ({
//                         label: `${item.name} (${item.phone})`,
//                         value: item.id.toString(),
//                       }))
//                     : []
//                 }
//                 value={formData.employee_id}
//                 onChange={(value) =>
//                   setFormData({ ...formData, employee_id: value })
//                 }
//                 className="!py-4"
//               />
//               {errors.employee_id && (
//                 <p className="text-red-500 text-sm mt-1">
//                   {errors.employee_id}
//                 </p>
//               )}
//             </div>
//           )}

//           {/* Expense Type */}
//           {!isTada && (
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Expense Type <span className="text-red-500">*</span>
//               </label>
//               <CustomSelect
//                 options={
//                   expenseTypes
//                     ? expenseTypes
//                         ?.filter(
//                           (item) => !["salary", "tada"].includes(item.slug),
//                         )
//                         ?.map((item) => ({
//                           label: item.name,
//                           value: item.id.toString(),
//                         }))
//                     : []
//                 }
//                 value={formData.expense_type.toString()}
//                 onChange={(value) =>
//                   setFormData({ ...formData, expense_type: Number(value) })
//                 }
//                 onLoadMore={loadMore}
//                 hasMore={hasMore}
//                 loading={expenseTypeLoading}
//                 onSearchChange={setSearch}
//                 className="!py-4"
//               />
//               {errors.expense_type && (
//                 <p className="text-red-500 text-sm mt-1">
//                   {errors.expense_type}
//                 </p>
//               )}
//             </div>
//           )}

//           {/* Invoice Number & Amount */}
//           <div className="grid grid-cols-2 gap-4">
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Amount <span className="text-red-500">*</span>
//               </label>
//               <CustomInput
//                 type="number"
//                 name="amount"
//                 value={formData.amount}
//                 onChange={handleInputChange}
//                 placeholder="0.00"
//               />
//               {errors.amount && (
//                 <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
//               )}
//             </div>
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Expense Date <span className="text-red-500">*</span>
//               </label>
//               <CustomInput
//                 type="date"
//                 name="expense_date"
//                 value={formData.expense_date}
//                 onChange={handleInputChange}
//               />
//               {errors.expense_date && (
//                 <p className="text-red-500 text-sm mt-1">
//                   {errors.expense_date}
//                 </p>
//               )}
//             </div>
//           </div>

//           {/* Description */}
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-2">
//               Description <span className="text-red-500"></span>
//             </label>
//             <Textarea
//               name="description"
//               value={formData.description}
//               onChange={handleInputChange}
//               placeholder="Enter expense description..."
//               rows={4}
//               className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all resize-none ${
//                 errors.description ? "border-red-500" : "border-gray-300"
//               }`}
//             />
//             {errors.description && (
//               <p className="text-red-500 text-sm mt-1">{errors.description}</p>
//             )}
//           </div>

//           {/* Attachment (Optional) */}
//           <div>
//             <label className="block text-sm font-semibold text-gray-700 mb-2">
//               Attachment{" "}
//               <span className="text-gray-400 text-xs">(Optional)</span>
//             </label>
//             <FileUpload
//               onChange={(e) => setAttachment(e)}
//               file={attachment === null ? "" : attachment}
//             />
//             {isEdit && typeof attachment === "string" && attachment && (
//               <p className="text-sm text-gray-600 mt-2">
//                 Current file:{" "}
//                 <a
//                   href={attachment}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="text-orange-600 hover:underline"
//                 >
//                   View attachment
//                 </a>
//               </p>
//             )}
//           </div>

//           {/* Submit Error */}
//           {errors.submit && (
//             <div className="bg-red-50 border border-red-200 rounded-lg p-3">
//               <p className="text-red-600 text-sm">{errors.submit}</p>
//             </div>
//           )}
//         </div>

//         {/* Footer Buttons */}
//         <AlertDialogFooter className="gap-2 sm:gap-2 mt-6">
//           <AlertDialogCancel
//             type="button"
//             disabled={loading}
//             className="border-gray-300 hover:bg-gray-100"
//           >
//             Cancel
//           </AlertDialogCancel>
//           <button
//             onClick={handleSubmit}
//             disabled={loading}
//             className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-orange-300 disabled:cursor-not-allowed font-medium transition-colors"
//           >
//             {loading
//               ? isEdit
//                 ? "Updating..."
//                 : "Creating..."
//               : isEdit
//                 ? "Update Expense"
//                 : "Create Expense"}
//           </button>
//         </AlertDialogFooter>
//       </AlertDialogContent>
//     </AlertDialog>
//   );
// }
"use client";
import React, {
  Dispatch,
  SetStateAction,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { FileText, Upload, X } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { COMPANY_EXPENSES_API } from "@/api/api";
import { ExpenseItem } from "@/hooks/expenses/useExpenses";
import Swal from "sweetalert2";
import FileUpload from "../shared/custom/FileUpload";
import CustomBasicSelect from "../shared/custom/CustomBasicSelect";
import CustomInput from "../shared/custom/CustomInput";
import { Textarea } from "../ui/textarea";
import { IStaff } from "@/hooks/human-resource/useStaff";
import { useInfiniteExpenseTypes } from "@/hooks/expenses/useInfiniteExpenseType";
import CustomSelect from "../shared/custom/CustomSelect";

interface ExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  employees?: IStaff[] | null;
  setData: Dispatch<SetStateAction<ExpenseItem[] | null>>;
  editData?: ExpenseItem | null;
  isEdit?: boolean;
  isTada?: boolean;
}

export default function ExpenseModal({
  open,
  onOpenChange,
  onSuccess,
  employees = [],
  setData,
  editData = null,
  isEdit = true,
  isTada = false,
}: ExpenseModalProps) {
  const { token } = useSelector((state: RootState) => state.user);
  const {
    expenseTypes,
    loading: expenseTypeLoading,
    hasMore,
    loadMore,
    setSearch,
  } = useInfiniteExpenseTypes({
    hasPermission: true,
  });

  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState<File | string>("");
  const [formData, setFormData] = useState({
    expense_type: "",
    description: "",
    amount: "",
    expense_date: "",
    employee_id: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const isInitializedRef = useRef(false);

  // Only populate form when modal opens or when editing specific data changes
  useEffect(() => {
    // Reset initialization flag when modal closes
    if (!open) {
      isInitializedRef.current = false;
      return;
    }

    // Skip if already initialized for this modal session
    if (isInitializedRef.current) {
      return;
    }

    if (isEdit && editData) {
      setFormData({
        expense_type: editData.expense_type.id.toString(),
        description: editData.description,
        amount: editData.amount.toString(),
        expense_date: editData.expense_date,
        employee_id: editData.employee?.id?.toString() || "",
      });
      setAttachment(editData.attachment || "");
    } else {
      // For TA/DA mode, set the expense type once we have the data
      const tadaType = expenseTypes?.find(
        (t) => t.slug === "tada" || t.name === "TA/DA",
      );
      setFormData({
        expense_type: isTada && tadaType ? tadaType.id.toString() : "",
        description: "",
        amount: "",
        expense_date: "",
        employee_id: "",
      });
      setAttachment("");
    }

    isInitializedRef.current = true;
  }, [open, isEdit, editData?.id]); // Only depend on open, isEdit, and editData.id

  // Separate effect to set TA/DA expense type when expenseTypes loads
  useEffect(() => {
    if (
      isTada &&
      !isEdit &&
      open &&
      !formData.expense_type &&
      expenseTypes?.length
    ) {
      const tadaType = expenseTypes.find(
        (t) => t.slug === "tada" || t.name === "TA/DA",
      );
      if (tadaType) {
        setFormData((prev) => ({
          ...prev,
          expense_type: tadaType.id.toString(),
        }));
      }
    }
  }, [isTada, isEdit, open, expenseTypes, formData.expense_type]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleExpenseTypeChange = (value: string) => {
    setFormData((prev) => ({ ...prev, expense_type: value }));
    if (errors.expense_type) {
      setErrors((prev) => ({ ...prev, expense_type: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.expense_type || formData.expense_type === "0")
      newErrors.expense_type = "Expense type is required";
    if (!formData.amount || parseFloat(formData.amount) <= 0)
      newErrors.amount = "Valid amount is required";
    if (!formData.expense_date)
      newErrors.expense_date = "Expense date is required";

    if (isTada && !formData.employee_id) {
      newErrors.employee_id = "Employee is required for TA-DA";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append("expense_date", formData.expense_date);
      submitData.append("expense_type_id", formData.expense_type);
      submitData.append("amount", formData.amount);
      submitData.append("description", formData.description);

      if (formData.employee_id) {
        submitData.append("employee_id", formData.employee_id);
      }

      if (attachment && typeof attachment !== "string") {
        submitData.append("attachment", attachment);
      }

      const url =
        isEdit && editData
          ? `${COMPANY_EXPENSES_API}/${editData.id}`
          : COMPANY_EXPENSES_API;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: submitData,
      });

      const result = await response.json();

      if (result.success) {
        setFormData({
          expense_type: "",
          description: "",
          amount: "",
          expense_date: "",
          employee_id: "",
        });
        setAttachment("");
        isInitializedRef.current = false;
        onOpenChange(false);

        if (isEdit) {
          setData((prev) =>
            prev
              ? prev.map((item) =>
                  item.id === editData?.id ? result.data : item,
                )
              : [result.data],
          );
        } else {
          setData((prev) => [result.data, ...(prev || [])]);
        }

        Swal.fire({
          icon: "success",
          title: "Success",
          text:
            result.message ||
            `Expense ${isEdit ? "updated" : "added"} successfully`,
        });

        onSuccess?.();
      } else {
        setErrors({
          submit:
            result.message ||
            `Failed to ${isEdit ? "update" : "create"} expense`,
        });
      }
      window.dispatchEvent(new Event("refresh-sidebar-counts"));
    } catch (error) {
      setErrors({ submit: "An error occurred. Please try again." });
      console.error(
        `Error ${isEdit ? "updating" : "creating"} expense:`,
        error,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-bold text-orange-600 flex items-center gap-2">
            <FileText size={24} />
            {isEdit
              ? "Edit Expense"
              : isTada
                ? "Add TA-DA"
                : "Create New Expense"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600">
            {isEdit
              ? "Update the expense details below"
              : "Fill in the details below to create a new expense record"}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-5 mt-4">
          {isTada && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Employee <span className="text-red-500">*</span>
              </label>
              <CustomBasicSelect
                data={
                  employees
                    ? employees.map((item) => ({
                        label: `${item.name} (${item.phone})`,
                        value: item.id.toString(),
                      }))
                    : []
                }
                value={formData.employee_id}
                onChange={(value) =>
                  setFormData({ ...formData, employee_id: value })
                }
                className="!py-4"
              />
              {errors.employee_id && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.employee_id}
                </p>
              )}
            </div>
          )}

          {/* Expense Type */}
          {!isTada && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Expense Type <span className="text-red-500">*</span>
              </label>
              <CustomSelect
                options={
                  expenseTypes
                    ? expenseTypes
                        .filter(
                          (item) => !["salary", "tada"].includes(item.slug),
                        )
                        .map((item) => ({
                          label: item.name,
                          value: item.id.toString(),
                        }))
                    : []
                }
                value={formData.expense_type}
                onChange={handleExpenseTypeChange}
                onLoadMore={loadMore}
                hasMore={hasMore}
                loading={expenseTypeLoading}
                onSearchChange={setSearch}
                placeholder="Select expense type..."
                className="!py-4"
              />
              {errors.expense_type && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.expense_type}
                </p>
              )}
            </div>
          )}

          {/* Amount & Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Amount <span className="text-red-500">*</span>
              </label>
              <CustomInput
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="0.00"
              />
              {errors.amount && (
                <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Expense Date <span className="text-red-500">*</span>
              </label>
              <CustomInput
                type="date"
                name="expense_date"
                value={formData.expense_date}
                onChange={handleInputChange}
              />
              {errors.expense_date && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.expense_date}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <Textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter expense description..."
              rows={4}
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all resize-none ${
                errors.description ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          {/* Attachment */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Attachment{" "}
              <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <FileUpload
              onChange={(e) => setAttachment(e)}
              file={attachment === null ? "" : attachment}
            />
            {isEdit && typeof attachment === "string" && attachment && (
              <p className="text-sm text-gray-600 mt-2">
                Current file:{" "}
                <a
                  href={attachment}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-orange-600 hover:underline"
                >
                  View attachment
                </a>
              </p>
            )}
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{errors.submit}</p>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <AlertDialogFooter className="gap-2 sm:gap-2 mt-6">
          <AlertDialogCancel
            type="button"
            disabled={loading}
            className="border-gray-300 hover:bg-gray-100"
          >
            Cancel
          </AlertDialogCancel>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-orange-300 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading
              ? isEdit
                ? "Updating..."
                : "Creating..."
              : isEdit
                ? "Update Expense"
                : "Create Expense"}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
