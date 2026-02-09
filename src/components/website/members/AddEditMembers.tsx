// "use client";
// import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
// import {
//   Dialog,
//   DialogClose,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { useDispatch, useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { setError } from "@/redux/features/user/userSlice";
// import { Save, X } from "lucide-react";
// import Swal from "sweetalert2";
// import FileUpload from "@/components/shared/custom/FileUpload";
// import { MEMBER_API } from "@/api/api";
// import { CmsMemberInterface } from "@/hooks/cms/members/useCmsMembers";

// interface Props {
//   isOpen: boolean;
//   onClose: () => void;
//   setMember: Dispatch<SetStateAction<CmsMemberInterface[]>>;
//   type: "add" | "edit" | "view";
//   member?: CmsMemberInterface | null;
// }

// const AddEditMember = ({
//   isOpen,
//   onClose,
//   setMember,
//   type = "add",
//   member = null,
// }: Props) => {
//   const [data, setData] = useState<CmsMemberInterface>({
//     name: "",
//     designation: "",
//     profile: "",
//     social_media: {
//       facebook: "",
//       twitter: "",
//       linkedin: "",
//       instagram: "",
//     },
//     status: "active",
//   });
//   const [loading, setLoading] = useState(false);
//   const { token, error } = useSelector((state: RootState) => state.user);
//   const dispatch = useDispatch();

//   const isView = type === "view";

//   useEffect(() => {
//     if (member) {
//       let parsedSocial = member.social_media;

//       // If backend returns JSON string, parse it
//       if (typeof parsedSocial === "string") {
//         try {
//           parsedSocial = JSON.parse(parsedSocial);
//         } catch (e) {
//           console.error("Invalid JSON in social_media:", e);
//           parsedSocial = {
//             facebook: "",
//             twitter: "",
//             linkedin: "",
//             instagram: "",
//           };
//         }
//       }

//       setData({
//         id: member.id,
//         name: member.name || "",
//         designation: member.designation || "",
//         profile: member.profile || "",
//         social_media: parsedSocial,
//         status: member.status || "active",
//         created_at: member.created_at,
//         updated_at: member.updated_at,
//       });
//     } else {
//       resetForm();
//     }
//   }, [member]);

//   const resetForm = () => {
//     setData({
//       name: "",
//       designation: "",
//       profile: "",
//       social_media: {
//         facebook: "",
//         twitter: "",
//         linkedin: "",
//         instagram: "",
//       },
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
//     if (!data.profile) {
//       dispatch(setError("Profile image is required"));
//       return;
//     }

//     setLoading(true);
//     try {
//       const formData = new FormData();
//       formData.append("name", data.name.trim());
//       formData.append("designation", data.designation.trim());
//       formData.append("status", data.status);
//       formData.append("social_media", JSON.stringify(data.social_media || {}));

//       if (data.profile instanceof File) {
//         formData.append("profile", data.profile);
//       }

//       const method = type === "edit" && member?.id ? "POST" : "POST";
//       const url =
//         type === "edit" && member?.id
//           ? `${MEMBER_API}/${member.id}`
//           : MEMBER_API;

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
//               ? "Member updated successfully"
//               : "Member added successfully"),
//           timer: 1500,
//           showConfirmButton: false,
//         });

//         setMember((prev) => {
//           if (type === "edit") {
//             return prev.map((m) => (m.id === result.data.id ? result.data : m));
//           }
//           return [...prev, result.data];
//         });

//         resetForm();
//         onClose();
//       } else {
//         dispatch(setError(result.message || "Something went wrong"));
//       }
//     } catch (err) {
//       console.error(err);
//       dispatch(setError("Failed to save member. Please try again."));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
//       <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle className="text-2xl font-bold text-orange-800">
//             {isView
//               ? "View Member"
//               : type === "edit"
//               ? "Edit Member"
//               : "Add Member"}
//           </DialogTitle>
//           <DialogDescription className="text-gray-600">
//             {isView
//               ? "Viewing member details."
//               : "Fill in the member details below."}
//           </DialogDescription>
//         </DialogHeader>

//         {/* VIEW MODE */}
//         {isView ? (
//           <div className="space-y-5 mt-4">
//             {/* Profile */}
//             {data.profile && (
//               <div className="flex justify-center">
//                 <img
//                   src={
//                     typeof data.profile === "string"
//                       ? data.profile
//                       : URL.createObjectURL(data.profile)
//                   }
//                   alt={data.name}
//                   className="w-32 h-32 object-cover rounded-full border-4 border-orange-200 shadow"
//                 />
//               </div>
//             )}

//             {/* Basic Info */}
//             {data.name && (
//               <div className="text-center">
//                 <h2 className="text-xl font-bold text-gray-800">{data.name}</h2>
//                 {data.designation && (
//                   <p className="text-gray-500">{data.designation}</p>
//                 )}
//               </div>
//             )}

//             {/* Status */}
//             <div className="flex justify-center">
//               <span
//                 className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
//                   data.status === "active"
//                     ? "bg-green-100 text-green-700"
//                     : "bg-gray-100 text-gray-600"
//                 }`}
//               >
//                 {data.status?.charAt(0).toUpperCase() + data.status.slice(1)}
//               </span>
//             </div>

//             {/* Social Links */}
//             <div className="space-y-3">
//               {Object.entries(data.social_media || {}).filter(
//                 ([_, link]) => link
//               ).length > 0 && (
//                 <>
//                   <h3 className="text-sm font-semibold text-gray-700">
//                     Social Links
//                   </h3>
//                   <div className="flex flex-wrap gap-3">
//                     {data.social_media?.facebook && (
//                       <a
//                         href={data.social_media.facebook}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-600 hover:underline"
//                       >
//                         Facebook
//                       </a>
//                     )}
//                     {data.social_media?.twitter && (
//                       <a
//                         href={data.social_media.twitter}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-sky-500 hover:underline"
//                       >
//                         Twitter
//                       </a>
//                     )}
//                     {data.social_media?.linkedin && (
//                       <a
//                         href={data.social_media.linkedin}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-blue-700 hover:underline"
//                       >
//                         LinkedIn
//                       </a>
//                     )}
//                     {data.social_media?.instagram && (
//                       <a
//                         href={data.social_media.instagram}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="text-pink-600 hover:underline"
//                       >
//                         Instagram
//                       </a>
//                     )}
//                   </div>
//                 </>
//               )}
//             </div>

//             <div className="flex justify-end mt-6 pt-4 border-t">
//               <DialogClose asChild>
//                 <button
//                   onClick={onClose}
//                   className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
//                 >
//                   <X className="w-4 h-4" />
//                   <span>Close</span>
//                 </button>
//               </DialogClose>
//             </div>
//           </div>
//         ) : (
//           /* ADD/EDIT FORM */
//           <>
//             <div className="space-y-5 mt-4">
//               {/* Name */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Name <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={data.name || ""}
//                   onChange={(e) => setData({ ...data, name: e.target.value })}
//                   placeholder="Enter member name"
//                   className="w-full px-4 py-2.5 border rounded-lg border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                 />
//               </div>

//               {/* Designation */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Designation <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={data.designation || ""}
//                   onChange={(e) =>
//                     setData({ ...data, designation: e.target.value })
//                   }
//                   placeholder="Enter member designation"
//                   className="w-full px-4 py-2.5 border rounded-lg border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                 />
//               </div>

//               {/* Profile */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Profile Image <span className="text-red-500">*</span>
//                 </label>
//                 <FileUpload
//                   file={data.profile}
//                   onChange={(file) => setData({ ...data, profile: file })}
//                 />
//               </div>

//               {/* Social media */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 {["facebook", "twitter", "linkedin", "instagram"].map(
//                   (platform) => (
//                     <div key={platform}>
//                       <label className="block text-sm font-semibold text-gray-700 mb-2 capitalize">
//                         {platform}
//                       </label>
//                       <input
//                         type="url"
//                         value={
//                           data.social_media?.[
//                             platform as keyof typeof data.social_media
//                           ] || ""
//                         }
//                         onChange={(e) =>
//                           setData({
//                             ...data,
//                             social_media: {
//                               ...data.social_media,
//                               [platform]: e.target.value,
//                             },
//                           })
//                         }
//                         placeholder={`https://${platform}.com/username`}
//                         className="w-full px-4 py-2.5 border rounded-lg border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                       />
//                     </div>
//                   )
//                 )}
//               </div>

//               {/* Status */}
//               <div>
//                 <label className="block text-sm font-semibold text-gray-700 mb-2">
//                   Status
//                 </label>
//                 <div className="flex gap-4">
//                   {["active", "inactive"].map((s) => (
//                     <label key={s} className="flex items-center cursor-pointer">
//                       <input
//                         type="radio"
//                         name="status"
//                         value={s}
//                         checked={data.status === s}
//                         onChange={() =>
//                           setData({
//                             ...data,
//                             status: s as "active" | "inactive",
//                           })
//                         }
//                         className="w-4 h-4 text-orange-600"
//                       />
//                       <span className="ml-2 text-sm capitalize">{s}</span>
//                     </label>
//                   ))}
//                 </div>
//               </div>
//             </div>

//             {error && (
//               <div className="mt-4 bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded-lg">
//                 <span className="text-sm">{error}</span>
//               </div>
//             )}

//             <div className="flex gap-3 justify-end mt-6 pt-4 border-t">
//               <DialogClose asChild>
//                 <button
//                   className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
//                   onClick={() => {
//                     resetForm();
//                     onClose();
//                   }}
//                 >
//                   <X className="w-4 h-4" />
//                   <span>Close</span>
//                 </button>
//               </DialogClose>

//               <button
//                 disabled={loading}
//                 onClick={handleSave}
//                 className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all font-medium shadow-md hover:shadow-lg disabled:opacity-50"
//               >
//                 <Save className="w-4 h-4" />
//                 <span>{loading ? "Saving..." : "Save"}</span>
//               </button>
//             </div>
//           </>
//         )}
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default AddEditMember;

"use client";
import React, { useEffect, useState, Dispatch, SetStateAction } from "react";
import { Globe, X, Save, Building2, Calendar } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import FileUpload from "@/components/shared/custom/FileUpload";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { setError } from "@/redux/features/user/userSlice";
import { MEMBER_API } from "@/api/api";
import Swal from "sweetalert2";
import { CmsMemberInterface } from "@/hooks/cms/members/useCmsMembers";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  setMember: Dispatch<SetStateAction<CmsMemberInterface[]>>;
  type: "add" | "edit" | "view";
  member?: CmsMemberInterface | null;
}

const AddEditMember = ({ isOpen, onClose, setMember, type, member }: Props) => {
  const [data, setData] = useState<CmsMemberInterface>({
    name: "",
    designation: "",
    profile: "",
    social_media: {
      facebook: "",
      twitter: "",
      linkedin: "",
      instagram: "",
    },
    status: "active",
  });
  const [loading, setLoading] = useState(false);
  const { token, error } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  const isView = type === "view";

  useEffect(() => {
    if (member) {
      let parsedSocial: any = member.social_media;

      if (typeof parsedSocial === "string") {
        try {
          parsedSocial = JSON.parse(parsedSocial);
        } catch (e) {
          console.error("Invalid JSON in social_media:", e);
          parsedSocial = {
            facebook: "",
            twitter: "",
            linkedin: "",
            instagram: "",
          };
        }
      }

      setData({
        id: member.id,
        name: member.name || "",
        designation: member.designation || "",
        profile: member.profile || "",
        social_media: parsedSocial,
        status: member.status || "active",
        created_at: member.created_at,
        updated_at: member.updated_at,
      });
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member, isOpen]);

  const resetForm = () => {
    setData({
      name: "",
      designation: "",
      profile: "",
      social_media: {
        facebook: "",
        twitter: "",
        linkedin: "",
        instagram: "",
      },
      status: "active",
    });
    dispatch(setError(null));
  };

  const handleSave = async () => {
    if (!data.name?.trim()) {
      dispatch(setError("Name is required"));
      return;
    }
    if (!data.designation?.trim()) {
      dispatch(setError("Designation is required"));
      return;
    }
    if (!data.profile) {
      dispatch(setError("Profile image is required"));
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", data.name.trim());
      formData.append("designation", data.designation.trim());
      formData.append("status", data.status);
      formData.append("social_media", JSON.stringify(data.social_media || {}));

      if (data.profile instanceof File) {
        formData.append("profile", data.profile);
      }

      const url =
        type === "edit" && member?.id
          ? `${MEMBER_API}/${member.id}`
          : MEMBER_API;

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
              ? "Member updated successfully"
              : "Member added successfully"),
          timer: 1500,
          showConfirmButton: false,
        });

        setMember((prev: CmsMemberInterface[]) => {
          if (type === "edit") {
            return prev.map((m) => (m.id === result.data.id ? result.data : m));
          }
          return [...prev, result.data];
        });

        resetForm();
        onClose();
      } else {
        dispatch(setError(result.message || "Something went wrong"));
      }
    } catch (err) {
      console.error(err);
      dispatch(setError("Failed to save member. Please try again."));
    } finally {
      setLoading(false);
    }
  };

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
                  ? "Member Details"
                  : type === "edit"
                  ? "Edit Member"
                  : "Add New Member"}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-base text-gray-500">
                {isView
                  ? "View complete member information below"
                  : "Fill in the member information. All fields marked with * are required."}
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
              {/* Profile */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Profile
                </label>
                <div className="flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-8 min-h-[200px]">
                  {typeof data.profile === "string" && data.profile ? (
                    <img
                      src={data.profile}
                      alt={data.name}
                      className="max-h-48 max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <Building2 className="w-16 h-16 mx-auto mb-3 opacity-50" />
                      <span className="text-sm">No profile uploaded</span>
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

              {/* Socials */}
              <div>
                <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 block">
                  Social Links
                </label>
                <div className="flex flex-wrap gap-3">
                  {data.social_media?.facebook && (
                    <a
                      href={data.social_media.facebook}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Facebook
                    </a>
                  )}
                  {data.social_media?.twitter && (
                    <a
                      href={data.social_media.twitter}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sky-500 hover:underline"
                    >
                      Twitter
                    </a>
                  )}
                  {data.social_media?.linkedin && (
                    <a
                      href={data.social_media.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-700 hover:underline"
                    >
                      LinkedIn
                    </a>
                  )}
                  {data.social_media?.instagram && (
                    <a
                      href={data.social_media.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="text-pink-600 hover:underline"
                    >
                      Instagram
                    </a>
                  )}
                  {!Object.values(data.social_media || {}).some(Boolean) && (
                    <p className="text-gray-400 italic">No social links</p>
                  )}
                </div>
              </div>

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
              {/* Name */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Name <span className="text-orange-600">*</span>
                </label>
                <input
                  type="text"
                  value={data.name || ""}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  placeholder="Enter member name"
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

              {/* Profile */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-3 block">
                  Profile Image <span className="text-orange-600">*</span>
                </label>

                {data.profile && typeof data.profile === "string" ? (
                  <div className="relative w-fit border-2 border-orange-400 rounded-xl overflow-hidden shadow-lg">
                    <img
                      src={
                        typeof data.profile === "string"
                          ? data.profile
                          : URL.createObjectURL(data.profile)
                      }
                      alt="Preview"
                      className="w-64 h-64 object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <button
                      className="absolute top-2 right-2 z-10 bg-orange-500/80 hover:bg-orange-600 text-white rounded-full p-1 shadow-md transition-all duration-200"
                      onClick={() => setData({ ...data, profile: "" })}
                    >
                      <X />
                    </button>
                  </div>
                ) : (
                  <FileUpload
                    file={data.profile}
                    onChange={(file) => setData({ ...data, profile: file })}
                  />
                )}
              </div>

              {/* Social media */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["facebook", "twitter", "linkedin", "instagram"].map(
                  (platform) => (
                    <div key={platform}>
                      <label className="text-sm font-semibold text-gray-700 mb-3 block capitalize">
                        {platform}
                      </label>
                      <input
                        type="url"
                        value={
                          data.social_media?.[
                            platform as keyof typeof data.social_media
                          ] || ""
                        }
                        onChange={(e) =>
                          setData({
                            ...data,
                            social_media: {
                              ...(data.social_media || {}),
                              [platform]: e.target.value,
                            },
                          })
                        }
                        placeholder={`https://${platform}.com/username`}
                        className="w-full px-5 py-2 text-lg border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      />
                    </div>
                  )
                )}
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
                        onChange={(e) =>
                          setData({
                            ...data,
                            status: e.target.value as "active" | "inactive",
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
                <span>{loading ? "Saving..." : "Save Member"}</span>
              </button>
            )}
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AddEditMember;
