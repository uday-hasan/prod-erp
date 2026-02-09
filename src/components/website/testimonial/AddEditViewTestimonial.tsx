// "use client";
// import React, { useEffect, useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogClose,
//   DialogTrigger,
// } from "@/components/ui/dialog";
// import { Plus, Edit2, Eye, Save, X } from "lucide-react";
// import Swal from "sweetalert2";
// import { useDispatch, useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { setError } from "@/redux/features/user/userSlice";
// import FileUpload from "@/components/shared/custom/FileUpload";
// import { TESTIMONIAL_API } from "@/api/api";

// export interface CmsTestimonial {
//   id?: number;
//   name: string;
//   designation: string;
//   comment?: string;
//   avatar: File | string;
//   company_name?: string;
//   status: "active" | "inactive";
//   created_at?: string;
//   updated_at?: string;
// }

// interface Props {
//   testimonial?: CmsTestimonial | null;
//   type: "add" | "edit" | "view";
//   setTestimonials: React.Dispatch<React.SetStateAction<CmsTestimonial[]>>;
//   isOpen: boolean;
//   onClose: () => void;
// }

// const AddEditViewTestimonial = ({
//   testimonial = null,
//   type,
//   setTestimonials,
//   isOpen,
//   onClose,
// }: Props) => {
//   const dispatch = useDispatch();
//   const { token, error } = useSelector((state: RootState) => state.user);

//   const [data, setData] = useState<CmsTestimonial>({
//     name: "",
//     designation: "",
//     comment: "",
//     avatar: "",
//     company_name: "",
//     status: "active",
//   });

//   const [loading, setLoading] = useState(false);

//   // Initialize form when testimonial changes
//   useEffect(() => {
//     if (testimonial) {
//       setData({
//         id: testimonial.id,
//         name: testimonial.name || "",
//         designation: testimonial.designation || "",
//         comment: testimonial.comment || "",
//         avatar: testimonial.avatar || "",
//         company_name: testimonial.company_name || "",
//         status: testimonial.status || "active",
//         created_at: testimonial.created_at,
//         updated_at: testimonial.updated_at,
//       });
//     } else {
//       resetForm();
//     }
//   }, [testimonial]);

//   const resetForm = () => {
//     setData({
//       name: "",
//       designation: "",
//       comment: "",
//       avatar: "",
//       company_name: "",
//       status: "active",
//     });
//     dispatch(setError(null));
//   };

//   const handleSave = async () => {
//     if (!data.name.trim()) {
//       dispatch(setError("Name is required"));
//       return;
//     }
//     if (!data.designation.trim()) {
//       dispatch(setError("Designation is required"));
//       return;
//     }
//     if (!data.avatar) {
//       dispatch(setError("Avatar is required"));
//       return;
//     }

//     setLoading(true);
//     try {
//       const formData = new FormData();
//       formData.append("name", data.name.trim());
//       formData.append("designation", data.designation.trim());
//       if (data.comment) formData.append("comment", data.comment.trim());
//       if (data.company_name)
//         formData.append("company_name", data.company_name.trim());
//       formData.append("status", data.status);

//       if (data.avatar instanceof File) {
//         formData.append("avatar", data.avatar);
//       }

//       const method = type === "edit" ? "POST" : "POST";
//       const url =
//         type === "edit" && data.id
//           ? `${TESTIMONIAL_API}/${data.id}`
//           : TESTIMONIAL_API;

//       const response = await fetch(url, {
//         method,
//         headers: {
//           Authorization: `Bearer ${token}`,
//           Accept: "application/json",
//         },
//         body: formData,
//       });

//       const result = await response.json();
//       if (result.success) {
//         Swal.fire({
//           icon: "success",
//           title: "Success",
//           text:
//             result.message ||
//             (type === "edit"
//               ? "Testimonial updated successfully"
//               : "Testimonial added successfully"),
//           timer: 1800,
//           showConfirmButton: false,
//         });

//         // Update local list
//         setTestimonials((prev) => {
//           if (type === "edit") {
//             return prev.map((t) => (t.id === result.data.id ? result.data : t));
//           }
//           return [...prev, result.data];
//         });

//         onClose();
//         resetForm();
//       } else {
//         dispatch(setError(result.message || "Something went wrong"));
//       }
//     } catch (err) {
//       console.error(err);
//       dispatch(setError("Failed to save testimonial. Please try again."));
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isView = type === "view";

//   const icon =
//     type === "add" ? (
//       <Plus className="w-4 h-4" />
//     ) : type === "edit" ? (
//       <Edit2 className="w-4 h-4" />
//     ) : (
//       <Eye className="w-4 h-4" />
//     );

//   const buttonLabel =
//     type === "add"
//       ? "Add Testimonial"
//       : type === "edit"
//       ? "Edit Testimonial"
//       : "View Testimonial";

//   return (
//     <Dialog
//       open={isOpen}
//       onOpenChange={(open) => {
//         if (!open) {
//           resetForm();
//           onClose();
//         }
//       }}
//     >
//       <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="text-2xl font-bold text-orange-800">
//             {isView
//               ? "View Testimonial"
//               : type === "edit"
//               ? "Edit Testimonial"
//               : "Add New Testimonial"}
//           </DialogTitle>
//           <DialogDescription className="text-gray-600">
//             {isView
//               ? "You are viewing the testimonial details."
//               : "Fill in the testimonial details below. Fields marked with * are required."}
//           </DialogDescription>
//         </DialogHeader>

//         {isView ? (
//           <div className="space-y-4 mt-4">
//             <div className="flex flex-col items-center">
//               {typeof data.avatar === "string" && (
//                 <img
//                   src={data.avatar}
//                   alt={data.name}
//                   className="h-24 w-24 rounded-full object-cover border"
//                 />
//               )}
//               <h3 className="mt-3 text-lg font-semibold text-gray-800">
//                 {data.name}
//               </h3>
//               <p className="text-sm text-gray-500">{data.designation}</p>
//               {data.company_name && (
//                 <p className="text-sm text-gray-400">{data.company_name}</p>
//               )}
//             </div>

//             {data.comment && (
//               <p className="text-gray-700 bg-gray-50 p-3 rounded-md italic border">
//                 “{data.comment}”
//               </p>
//             )}
//           </div>
//         ) : (
//           <div className="space-y-5 mt-4">
//             {/* Avatar */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Avatar <span className="text-red-500">*</span>
//               </label>
//               <FileUpload
//                 file={data.avatar}
//                 onChange={(file) => setData({ ...data, avatar: file })}
//               />
//             </div>

//             {/* Name */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Name <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 value={data.name || ""}
//                 onChange={(e) => setData({ ...data, name: e.target.value })}
//                 className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
//                 placeholder="Enter name"
//               />
//             </div>

//             {/* Designation */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Designation <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 value={data.designation || ""}
//                 onChange={(e) =>
//                   setData({ ...data, designation: e.target.value })
//                 }
//                 className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
//                 placeholder="Enter designation"
//               />
//             </div>

//             {/* Company Name */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Company Name
//               </label>
//               <input
//                 type="text"
//                 value={data.company_name || ""}
//                 onChange={(e) =>
//                   setData({ ...data, company_name: e.target.value })
//                 }
//                 className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
//                 placeholder="Enter company name"
//               />
//             </div>

//             {/* Comment */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Comment
//               </label>
//               <textarea
//                 value={data.comment || ""}
//                 onChange={(e) => setData({ ...data, comment: e.target.value })}
//                 className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none min-h-[100px]"
//                 placeholder="Enter testimonial comment"
//               />
//             </div>

//             {/* Status */}
//             <div>
//               <label className="block text-sm font-semibold text-gray-700 mb-2">
//                 Status
//               </label>
//               <div className="flex gap-4">
//                 {["active", "inactive"].map((status) => (
//                   <label key={status} className="flex items-center gap-2">
//                     <input
//                       type="radio"
//                       name="status"
//                       value={status}
//                       checked={data.status === status}
//                       onChange={(e) =>
//                         setData({
//                           ...data,
//                           status: e.target.value as "active" | "inactive",
//                         })
//                       }
//                       className="w-4 h-4 text-orange-600 focus:ring-orange-500"
//                     />
//                     <span className="capitalize text-gray-700">{status}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Error Message */}
//         {error && (
//           <div className="mt-4 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg text-sm">
//             {error}
//           </div>
//         )}

//         {/* Footer */}
//         <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
//           <DialogClose asChild>
//             <button
//               className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
//               onClick={resetForm}
//             >
//               <X className="w-4 h-4" />
//               Close
//             </button>
//           </DialogClose>

//           {!isView && (
//             <button
//               disabled={loading}
//               onClick={handleSave}
//               className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-md disabled:opacity-50"
//             >
//               <Save className="w-4 h-4" />
//               {loading ? "Saving..." : "Save"}
//             </button>
//           )}
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default AddEditViewTestimonial;

"use client";
import React, { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Globe,
  X,
  Save,
  Building2,
  Calendar,
  Plus,
  Edit2,
  Eye,
} from "lucide-react";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import FileUpload from "@/components/shared/custom/FileUpload";
import { TESTIMONIAL_API } from "@/api/api";

export interface CmsTestimonial {
  id?: number;
  name: string;
  designation: string;
  comment?: string;
  avatar: File | string;
  company_name?: string;
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

interface Props {
  testimonial?: CmsTestimonial | null;
  type: "add" | "edit" | "view";
  setTestimonials: React.Dispatch<React.SetStateAction<CmsTestimonial[]>>;
  isOpen: boolean;
  onClose: () => void;
}

const AddEditViewTestimonial = ({
  testimonial = null,
  type,
  setTestimonials,
  isOpen,
  onClose,
}: Props) => {
  const dispatch = useDispatch();
  const { token, error } = useSelector((state: RootState) => state.user);

  const [data, setData] = useState<CmsTestimonial>({
    name: "",
    designation: "",
    comment: "",
    avatar: "",
    company_name: "",
    status: "active",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (testimonial) {
      setData({
        id: testimonial.id,
        name: testimonial.name || "",
        designation: testimonial.designation || "",
        comment: testimonial.comment || "",
        avatar: testimonial.avatar || "",
        company_name: testimonial.company_name || "",
        status: testimonial.status || "active",
        created_at: testimonial.created_at,
        updated_at: testimonial.updated_at,
      });
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testimonial, isOpen]);

  const resetForm = () => {
    setData({
      name: "",
      designation: "",
      comment: "",
      avatar: "",
      company_name: "",
      status: "active",
    });
    dispatch(setError(null));
  };

  const handleSave = async () => {
    if (!data.name.trim()) {
      dispatch(setError("Name is required"));
      return;
    }
    if (!data.designation.trim()) {
      dispatch(setError("Designation is required"));
      return;
    }
    if (!data.avatar) {
      dispatch(setError("Avatar is required"));
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name.trim());
      formData.append("designation", data.designation.trim());
      if (data.comment) formData.append("comment", data.comment.trim());
      if (data.company_name)
        formData.append("company_name", data.company_name.trim());
      formData.append("status", data.status);

      if (data.avatar instanceof File) {
        formData.append("avatar", data.avatar);
      }

      const url =
        type === "edit" && data.id
          ? `${TESTIMONIAL_API}/${data.id}`
          : TESTIMONIAL_API;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "Success",
          text:
            result.message ||
            (type === "edit"
              ? "Testimonial updated successfully"
              : "Testimonial added successfully"),
          timer: 1800,
          showConfirmButton: false,
        });

        setTestimonials((prev) => {
          if (type === "edit") {
            return prev.map((t) => (t.id === result.data.id ? result.data : t));
          }
          return [...prev, result.data];
        });

        onClose();
        resetForm();
      } else {
        dispatch(setError(result.message || "Something went wrong"));
      }
    } catch (err) {
      console.error(err);
      dispatch(setError("Failed to save testimonial. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const isView = type === "view";

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(o) => {
        if (!o) {
          resetForm();
          onClose();
        }
      }}
    >
      <AlertDialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto p-0">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 z-10">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-2">
              <AlertDialogTitle className="text-3xl font-bold text-gray-900">
                {isView
                  ? "Testimonial Details"
                  : type === "edit"
                  ? "Edit Testimonial"
                  : "Add New Testimonial"}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-base text-gray-500">
                {isView
                  ? "View complete testimonial information below"
                  : "Fill in the testimonial information. All fields marked with * are required."}
              </AlertDialogDescription>
            </div>

            <button
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="ml-4 p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-8 py-6">
          {isView ? (
            <div className="space-y-8">
              {/* Avatar */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Avatar
                </label>
                <div className="flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-8 min-h-[200px]">
                  {typeof data.avatar === "string" && data.avatar ? (
                    <img
                      src={data.avatar}
                      alt={data.name}
                      className="max-h-48 max-w-full object-contain rounded-full"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <Building2 className="w-16 h-16 mx-auto mb-3 opacity-50" />
                      <span className="text-sm">No avatar uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Basic Info */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Name
                </label>
                <p className="text-2xl font-bold text-gray-900">{data.name}</p>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Designation
                </label>
                <p className="text-base text-gray-700">
                  {data.designation || "—"}
                </p>
              </div>

              {/* Status */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Status
                </label>
                <span
                  className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold ${
                    data.status === "active"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {data.status === "active" ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Comment */}
              {data.comment && (
                <div>
                  <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                    Comment
                  </label>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg border">
                    “{data.comment}”
                  </p>
                </div>
              )}

              {/* Dates */}
              {data.created_at && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-200">
                  <div>
                    <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                      Created At
                    </label>
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <span className="text-base font-medium">
                        {new Date(data.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                  {data.updated_at && (
                    <div>
                      <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                        Last Updated
                      </label>
                      <div className="flex items-center gap-2 text-gray-700">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <span className="text-base font-medium">
                          {new Date(data.updated_at).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-7">
              {/* Avatar */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Avatar <span className="text-orange-600">*</span>
                </label>

                {data.avatar && typeof data.avatar === "string" ? (
                  <div className="relative w-fit border-2 border-orange-400 rounded-xl overflow-hidden shadow-lg">
                    <img
                      src={
                        typeof data.avatar === "string"
                          ? data.avatar
                          : URL.createObjectURL(data.avatar)
                      }
                      alt="Preview"
                      className="w-64 h-64 object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <button
                      className="absolute top-2 right-2 z-10 bg-orange-500/80 hover:bg-orange-600 text-white rounded-full p-1 shadow-md transition-all duration-200"
                      onClick={() => setData({ ...data, avatar: "" })}
                    >
                      <X />
                    </button>
                  </div>
                ) : (
                  <FileUpload
                    file={data.avatar}
                    onChange={(file) => setData({ ...data, avatar: file })}
                  />
                )}
              </div>

              {/* Name */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Name <span className="text-orange-600">*</span>
                </label>
                <input
                  type="text"
                  value={data.name || ""}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  placeholder="Enter name"
                  className="w-full px-5 py-2 text-lg border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Designation */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Designation <span className="text-orange-600">*</span>
                </label>
                <input
                  type="text"
                  value={data.designation || ""}
                  onChange={(e) =>
                    setData({ ...data, designation: e.target.value })
                  }
                  placeholder="Enter designation"
                  className="w-full px-5 py-2 text-lg border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Company Name */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Company Name
                </label>
                <input
                  type="text"
                  value={data.company_name || ""}
                  onChange={(e) =>
                    setData({ ...data, company_name: e.target.value })
                  }
                  placeholder="Enter company name"
                  className="w-full px-5 py-2 text-lg border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Comment */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Comment
                </label>
                <textarea
                  value={data.comment || ""}
                  onChange={(e) =>
                    setData({ ...data, comment: e.target.value })
                  }
                  placeholder="Enter testimonial comment"
                  className="w-full px-5 py-3 text-lg border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all min-h-[120px]"
                />
              </div>

              {/* Status */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Status
                </label>
                <div className="flex gap-6">
                  {["active", "inactive"].map((s) => (
                    <label
                      key={s}
                      className="flex items-center cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name="status"
                        value={s}
                        checked={data.status === s}
                        onChange={() =>
                          setData({
                            ...data,
                            status: s as "active" | "inactive",
                          })
                        }
                        className="w-5 h-5 text-orange-600 focus:ring-2 focus:ring-orange-500 cursor-pointer"
                      />
                      <span className="ml-3 text-base font-medium text-gray-700 capitalize group-hover:text-gray-900">
                        {s}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-2 rounded-lg">
              <p className="font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-end">
            <button
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="px-8 py-2 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-white hover:border-gray-400 transition-all font-semibold text-base"
            >
              {isView ? "Close" : "Cancel"}
            </button>

            {!isView && (
              <button
                disabled={loading}
                onClick={handleSave}
                className="px-8 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl transition-all font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-orange-600/30"
              >
                <Save className="w-5 h-5" />
                <span>{loading ? "Saving..." : "Save Testimonial"}</span>
              </button>
            )}
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AddEditViewTestimonial;
