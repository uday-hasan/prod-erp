// "use client";
// import { CUSTOMERS_API, STAFF_LIST_API } from "@/api/api";
// import { setError } from "@/redux/features/user/userSlice";
// import { User } from "@/redux/features/user/userTypes";
// import { RootState } from "@/redux/rootReducer";
// import React, { useEffect, useState, useTransition } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   User as UserIcon,
//   Mail,
//   Phone,
//   MapPin,
//   Calendar,
//   Globe,
//   Shield,
//   AlertCircle,
//   Loader2,
//   Badge,
//   Edit,
//   X,
//   Save,
// } from "lucide-react";
// import Swal from "sweetalert2";
// import useFetchRoleList from "@/hooks/useFetchRoleList";
// import { ICustomer } from "@/hooks/useCustomers";

// const ViewCustomer = ({ id }: { id: number }) => {
//   const [isPending, startTransition] = useTransition();
//   const [isEditing, setIsEditing] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const { token, error } = useSelector((state: RootState) => state.user);
//   const dispatch = useDispatch();
//   const [currUser, setCurrUser] = useState<null | ICustomer>(null);
//   const [editData, setEditData] = useState<any>({});

//   useEffect(() => {
//     const fetchUser = async () => {
//       try {
//         const response = await fetch(`${CUSTOMERS_API}/${id}`, {
//           method: "GET",
//           headers: {
//             "content-type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         });
//         const result = await response.json();
//         if (result.success) {
//           setCurrUser(result.data);
//           setEditData({
//             name: result.data.name || "",
//             email: result.data.email || "",
//             phone: result.data.phone || "",
//             gender: result.data.gender || "male",
//             type: result.data.type || "industrial",
//             profile_photo: null,
//             date_of_birth: result.data.date_of_birth || "",
//             company_name: result.data.company_name || "",
//             address: result.data.address || "",
//             city: result.data.city || "",
//             state: result.data.state || "",
//             postal_code: result.data.postal_code || "",
//             status: result.data.status || "active",
//           });
//           dispatch(setError(null));
//         } else {
//           dispatch(setError(result.message || "User not found"));
//         }
//       } catch (error) {
//         console.log(error);
//       }
//     };
//     startTransition(() => {
//       fetchUser();
//     });
//   }, [id, token]);

//   const EditInput = React.useCallback(
//     ({
//       label,
//       value,
//       onChange,
//       type = "text",
//       placeholder = "",
//     }: {
//       label: string;
//       value: string;
//       type?: any;
//       placeholder?: string;
//       onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
//     }) => (
//       <div>
//         <span className="text-sm font-semibold text-orange-600">{label}</span>
//         <input
//           type={type}
//           value={value || ""}
//           onChange={onChange}
//           placeholder={placeholder}
//           className="w-full mt-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all duration-200 bg-white/70 hover:bg-white placeholder-orange-400"
//         />
//       </div>
//     ),
//     []
//   );

//   const handleEdit = () => {
//     setIsEditing(true);
//   };

//   const handleCancel = () => {
//     setIsEditing(false);
//     // Reset form data to original user data
//     if (currUser) {
//       setEditData({
//         name: currUser.name || "",
//         email: currUser.email || "",
//         phone: currUser.phone || "",
//         profile_photo: null,
//         gender: currUser.gender || "male",
//         type: currUser.type || "industrial",
//         date_of_birth: currUser.date_of_birth || "",
//         company_name: currUser.company_name || "",
//         address: currUser.address || "",
//         city: currUser.city || "",
//         state: currUser.state || "",
//         postal_code: currUser.postal_code || "",
//         status: currUser.status || "active",
//       });
//     }
//     dispatch(setError(null));
//   };

//   const handleSave = async () => {
//     setLoading(true);
//     try {
//       const formData = new FormData();
//       formData.append("_method", "POST");
//       Object.keys(editData).forEach((key) => {
//         if (key === "profile_picture" && editData[key]) {
//           formData.append(key, editData[key]);
//         } else if (key !== "profile_picture" && editData[key] !== null) {
//           formData.append(key, editData[key]);
//         }
//       });

//       const response = await fetch(`${STAFF_LIST_API}/${id}`, {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${token}`,
//           Accept: "application/json",
//         },
//         body: formData,
//       });

//       const result = await response.json();
//       if (result.success) {
//         setCurrUser(result.data);
//         setIsEditing(false);
//         Swal.fire({
//           icon: "success",
//           title: "Success",
//           text: result.message || "User updated successfully",
//         });
//         dispatch(setError(null));
//       } else {
//         dispatch(
//           setError(result.message || "Something went wrong when updating user")
//         );
//       }
//     } catch (error) {
//       console.log(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Loading State
//   if (isPending) {
//     return (
//       <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl p-8 shadow-xl">
//         <div className="flex items-center justify-center space-x-3">
//           <Loader2 className="h-8 w-8 text-orange-600 animate-spin" />
//           <div className="text-lg font-semibold text-orange-800">
//             Loading user details...
//           </div>
//         </div>
//         <div className="mt-6 space-y-4">
//           {[...Array(4)].map((_, i) => (
//             <div key={i} className="animate-pulse">
//               <div className="h-4 bg-orange-200 rounded-lg w-full"></div>
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   }

//   // Error State
//   if (error) {
//     return (
//       <div className="bg-gradient-to-br from-red-50 via-orange-50 to-red-50 border-2 border-red-300 rounded-2xl p-8 shadow-xl">
//         <div className="flex items-center space-x-4 mb-4">
//           <div className="bg-red-100 p-3 rounded-full">
//             <AlertCircle className="h-8 w-8 text-red-600" />
//           </div>
//           <div>
//             <h3 className="text-xl font-bold text-red-800">
//               Error Loading User
//             </h3>
//             <p className="text-red-600 font-medium">
//               Unable to fetch User information
//             </p>
//           </div>
//         </div>
//         <div className="bg-red-100 border border-red-300 rounded-xl p-4">
//           <p className="text-red-800 font-medium">{error}</p>
//         </div>
//         <button
//           onClick={() => window.location.reload()}
//           className="mt-6 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
//         >
//           Try Again
//         </button>
//       </div>
//     );
//   }

//   // No User Found
//   if (!currUser) {
//     return (
//       <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl p-8 shadow-xl text-center">
//         <div className="bg-orange-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
//           <UserIcon className="h-10 w-10 text-orange-600" />
//         </div>
//         <h3 className="text-xl font-bold text-orange-800 mb-2">
//           No Staff Found
//         </h3>
//         <p className="text-orange-600">
//           The requested staff member could not be found.
//         </p>
//       </div>
//     );
//   }

//   // Format date function
//   const formatDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString("en-US", {
//       year: "numeric",
//       month: "long",
//       day: "numeric",
//     });
//   };

//   return (
//     <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl shadow-2xl overflow-hidden">
//       {/* Header Section */}
//       <div className="bg-orange-600 p-6 text-white">
//         <div className="flex items-center space-x-6">
//           <div className="relative">
//             {currUser.profile_photo ? (
//               <img
//                 src={currUser.profile_photo}
//                 alt={currUser.name}
//                 className="w-20 h-20 rounded-full border-white object-cover"
//               />
//             ) : (
//               <div className="w-20 h-20 bg-white/20 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
//                 <UserIcon className="h-10 w-10 text-white" />
//               </div>
//             )}
//             {isEditing && (
//               <div className="absolute -bottom-2 -right-2">
//                 <input
//                   type="file"
//                   accept="image/*"
//                   onChange={(e) =>
//                     setEditData({
//                       ...editData,
//                       profile_photo: e.target.files
//                         ? e.target.files[0]
//                         : null,
//                     })
//                   }
//                   className="w-8 h-8 opacity-0 cursor-pointer absolute"
//                 />
//                 <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center cursor-pointer">
//                   <Edit className="h-4 w-4 text-white" />
//                 </div>
//               </div>
//             )}
//             <div
//               className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white ${
//                 currUser.status === "active" ? "bg-green-500" : "bg-red-500"
//               }`}
//             ></div>
//           </div>
//           <div className="flex-1">
//             {isEditing ? (
//               <div className="space-y-2">
//                 <input
//                   type="text"
//                   value={editData.name}
//                   onChange={(e) =>
//                     setEditData({ ...editData, name: e.target.value })
//                   }
//                   className="text-2xl font-bold bg-white/20 border border-white/30 rounded px-2 py-1 text-white placeholder-white/70"
//                   placeholder="Full Name"
//                 />

//                 <select
//                   value={editData.status}
//                   onChange={(e) =>
//                     setEditData({ ...editData, status: e.target.value })
//                   }
//                   className="px-3 py-1 rounded-full text-xs font-bold bg-white text-orange-600"
//                 >
//                   <option value="active">ACTIVE</option>
//                   <option value="inactive">INACTIVE</option>
//                 </select>
//               </div>
//             ) : (
//               <>
//                 <h1 className="text-2xl font-bold mb-1">{currUser.name}</h1>
//                 <p className="text-orange-100 font-medium">
//                   {currUser.email}
//                 </p>
//                 <div className="flex items-center space-x-2 mt-2">
//                   <Badge className="h-4 w-4" />
//                   <span
//                     className={`px-3 py-1 rounded-full text-xs font-bold ${
//                       currUser.status === "active"
//                         ? "bg-green-500 text-white"
//                         : "bg-red-500 text-white"
//                     }`}
//                   >
//                     {currUser.status.toUpperCase()}
//                   </span>
//                 </div>
//               </>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Details Section */}
//       <div className="p-6 space-y-6">
//         {/* Contact Information */}
//         <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
//           <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
//             <Mail className="h-5 w-5" />
//             <span>Contact Information</span>
//           </h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {isEditing ? (
//               <>
//                 <EditInput
//                   label="Email"
//                   value={editData.email}
//                   onChange={(e) =>
//                     setEditData({ ...editData, email: e.target.value })
//                   }
//                   type="email"
//                   placeholder="Enter email"
//                 />
//                 <EditInput
//                   label="Phone"
//                   value={editData.phone}
//                   onChange={(e) =>
//                     setEditData({ ...editData, phone: e.target.value })
//                   }
//                   type="tel"
//                   placeholder="Enter phone"
//                 />
//               </>
//             ) : (
//               <>
//                 <div className="flex items-center space-x-3">
//                   <Mail className="h-4 w-4 text-orange-600" />
//                   <span className="text-orange-800 font-medium">
//                     {currUser.email}
//                   </span>
//                 </div>
//                 {currUser.phone && (
//                   <div className="flex items-center space-x-3">
//                     <Phone className="h-4 w-4 text-orange-600" />
//                     <span className="text-orange-800 font-medium">
//                       {currUser.phone}
//                     </span>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         </div>

//         {/* Personal Information */}
//         <div
//           className={`bg-white/70 rounded-xl p-5 border border-orange-200 ${
//             isEditing && "hidden"
//           }`}
//         >
//           <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
//             <UserIcon className="h-5 w-5" />
//             <span>Personal Information</span>
//           </h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {isEditing ? (
//               <>
//                 <EditInput
//                   label="Designation"
//                   value={editData.designation}
//                   onChange={(e) =>
//                     setEditData({ ...editData, designation: e.target.value })
//                   }
//                   placeholder="Enter designation"
//                 />
//                 <EditInput
//                   label="Date of Birth"
//                   value={editData.dob}
//                   onChange={(e) =>
//                     setEditData({ ...editData, dob: e.target.value })
//                   }
//                   type="date"
//                 />
//                 <div>
//                   <span className="text-sm font-semibold text-orange-600">
//                     Gender
//                   </span>
//                   <div className="flex space-x-4 mt-2">
//                     {["male", "female", "other"].map((g) => (
//                       <label key={g} className="flex items-center space-x-2">
//                         <input
//                           type="radio"
//                           name="gender"
//                           value={g}
//                           checked={editData.gender === g}
//                           onChange={(e) =>
//                             setEditData({ ...editData, gender: e.target.value })
//                           }
//                           className="text-orange-500 focus:ring-orange-500"
//                         />
//                         <span className="text-sm capitalize text-orange-800">
//                           {g}
//                         </span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>
//                 <EditInput
//                   label="NID"
//                   value={editData.nid}
//                   onChange={(e) =>
//                     setEditData({ ...editData, nid: e.target.value })
//                   }
//                   placeholder="Enter NID"
//                 />
//               </>
//             ) : (
//               <>
//                 {currUser.designation && (
//                   <div>
//                     <span className="text-sm font-semibold text-orange-600">
//                       Designation
//                     </span>
//                     <p className="text-orange-800 font-medium">
//                       {currUser.designation}
//                     </p>
//                   </div>
//                 )}
//                 {currUser.dob && (
//                   <div>
//                     <span className="text-sm font-semibold text-orange-600">
//                       Date of Birth
//                     </span>
//                     <div className="flex items-center space-x-2">
//                       <Calendar className="h-4 w-4 text-orange-600" />
//                       <p className="text-orange-800 font-medium">
//                         {formatDate(currUser.dob)}
//                       </p>
//                     </div>
//                   </div>
//                 )}
//                 {currUser.gender && (
//                   <div>
//                     <span className="text-sm font-semibold text-orange-600">
//                       Gender
//                     </span>
//                     <p className="text-orange-800 font-medium capitalize">
//                       {currUser.gender}
//                     </p>
//                   </div>
//                 )}
//                 {currUser.nid && (
//                   <div>
//                     <span className="text-sm font-semibold text-orange-600">
//                       NID
//                     </span>
//                     <p className="text-orange-800 font-medium">
//                       {currUser.nid}
//                     </p>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         </div>

//         {/* Address Information */}

//         <div
//           className={`bg-white/70 rounded-xl p-5 border border-orange-200 ${
//             isEditing && "hidden"
//           }`}
//         >
//           <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
//             <MapPin className="h-5 w-5" />
//             <span>Address Information</span>
//           </h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {isEditing ? (
//               <>
//                 <EditInput
//                   label="Street Address"
//                   value={editData.street_address}
//                   onChange={(e) =>
//                     setEditData({
//                       ...editData,
//                       street_address: e.target.value,
//                     })
//                   }
//                   placeholder="Enter street address"
//                 />
//                 <EditInput
//                   label="City"
//                   value={editData.city}
//                   onChange={(e) =>
//                     setEditData({ ...editData, city: e.target.value })
//                   }
//                   placeholder="Enter city"
//                 />
//                 <EditInput
//                   label="Thana"
//                   value={editData.thana}
//                   onChange={(e) =>
//                     setEditData({ ...editData, thana: e.target.value })
//                   }
//                   placeholder="Enter thana"
//                 />
//                 <EditInput
//                   label="District"
//                   value={editData.district}
//                   onChange={(e) =>
//                     setEditData({ ...editData, district: e.target.value })
//                   }
//                   placeholder="Enter district"
//                 />
//                 <EditInput
//                   label="Division"
//                   value={editData.division}
//                   onChange={(e) =>
//                     setEditData({ ...editData, division: e.target.value })
//                   }
//                   placeholder="Enter division"
//                 />
//                 <EditInput
//                   label="Post Code"
//                   value={editData.post_code}
//                   onChange={(e) =>
//                     setEditData({ ...editData, post_code: e.target.value })
//                   }
//                   placeholder="Enter post code"
//                 />
//                 <EditInput
//                   label="Country"
//                   value={editData.country}
//                   onChange={(e) =>
//                     setEditData({ ...editData, country: e.target.value })
//                   }
//                   placeholder="Enter country"
//                 />
//               </>
//             ) : (
//               <>
//                 <div>
//                   <span className="text-sm font-semibold text-orange-600">
//                     Street Address
//                   </span>
//                   <p className="text-orange-800 font-medium">
//                     {currUser.street_address ? currUser.street_address : "N/A"}
//                   </p>
//                 </div>

//                 <div>
//                   <span className="text-sm font-semibold text-orange-600">
//                     City
//                   </span>
//                   <p className="text-orange-800 font-medium">
//                     {currUser.city ? currUser.city : "N/A"}
//                   </p>
//                 </div>

//                 <div>
//                   <span className="text-sm font-semibold text-orange-600">
//                     Thana
//                   </span>
//                   <p className="text-orange-800 font-medium">
//                     {currUser.thana ? currUser.thana : "N/A"}
//                   </p>
//                 </div>

//                 <div>
//                   <span className="text-sm font-semibold text-orange-600">
//                     District
//                   </span>
//                   <p className="text-orange-800 font-medium">
//                     {currUser.district ? currUser.district : "N/A"}
//                   </p>
//                 </div>
//                 <div>
//                   <span className="text-sm font-semibold text-orange-600">
//                     Division
//                   </span>
//                   <p className="text-orange-800 font-medium">
//                     {currUser.division ? currUser.division : "N/A"}
//                   </p>
//                 </div>
//                 <div>
//                   <span className="text-sm font-semibold text-orange-600">
//                     Post Code
//                   </span>
//                   <p className="text-orange-800 font-medium">
//                     {currUser.postal_code ? currUser.postal_code : "N/A"}
//                   </p>
//                 </div>
//               </>
//             )}
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="text-center pt-4 border-t border-orange-200">
//           <p className="text-sm text-orange-600">
//             Member since {formatDate(currUser.created_at)}
//           </p>
//         </div>

//         {/* Action Buttons */}
//         <div className="flex justify-center pt-4">
//           {isEditing ? (
//             <div className="flex gap-4">
//               <button
//                 onClick={handleCancel}
//                 className="flex items-center space-x-2 px-6 py-3 border-2 border-orange-300 text-orange-700 bg-white rounded-xl hover:bg-orange-50 hover:border-orange-400 hover:text-orange-800 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
//               >
//                 <X className="w-4 h-4" />
//                 <span>Cancel</span>
//               </button>
//               <button
//                 onClick={handleSave}
//                 disabled={loading}
//                 className="bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 hover:from-orange-600 hover:via-orange-700 hover:to-orange-800 disabled:from-orange-400 disabled:via-orange-500 disabled:to-orange-600 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl flex items-center space-x-2 transition-all duration-200 font-bold shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95"
//               >
//                 <Save className="w-4 h-4" />
//                 <span>{loading ? "Saving..." : "Save Changes"}</span>
//               </button>
//             </div>
//           ) : (
//             <button
//               onClick={handleEdit}
//               className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 hover:from-orange-600 hover:via-orange-700 hover:to-orange-800 text-white px-8 py-3 rounded-xl font-bold shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200"
//             >
//               <Edit className="w-4 h-4" />
//               <span>Edit</span>
//             </button>
//           )}
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 text-red-800 px-4 py-3 rounded-xl flex items-center space-x-3 shadow-md">
//             <svg
//               className="w-5 h-5 flex-shrink-0 text-red-600"
//               fill="none"
//               stroke="currentColor"
//               strokeWidth={2.5}
//               viewBox="0 0 24 24"
//               xmlns="http://www.w3.org/2000/svg"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//               />
//             </svg>
//             <span className="text-sm font-medium">{error}</span>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ViewCustomer;

"use client";
import { CUSTOMERS_API } from "@/api/api";
import { setError } from "@/redux/features/user/userSlice";
import { RootState } from "@/redux/rootReducer";
import React, { useEffect, useState, useTransition } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
  Loader2,
  Badge,
  Edit,
  X,
  Save,
} from "lucide-react";
import Swal from "sweetalert2";
import { ICustomer } from "@/hooks/useCustomers";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "../auth/Unauthorized";
import AdditionalAddresses from "./AdditionalAddresses";

const ViewCustomer = ({ id }: { id: number }) => {
  const { checkAccess } = useCheckPermission();
  const editCustomer = checkAccess("customer.update");
  const viewCustomer = checkAccess("customer.view");
  const listCustomer = checkAccess("customer.list");
  const addCustomer = checkAccess("customer.create");
  const deleteCustomer = checkAccess("customer.delete");

  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { token, error } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const [customer, setCustomer] = useState<null | ICustomer>(null);
  const [editData, setEditData] = useState<any>({});

  useEffect(() => {
    if (!viewCustomer) {
      return;
    }
    const fetchCustomer = async () => {
      try {
        const response = await fetch(`${CUSTOMERS_API}/${id}`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const result = await response.json();
        if (result.success) {
          setCustomer(result.data);
          setEditData({
            name: result.data.name || "",
            email: result.data.email || "",
            phone: result.data.phone || "",
            gender: result.data.gender || "male",
            type: result.data.type || "industrial",
            profile_photo: null,
            date_of_birth: result.data.date_of_birth || "",
            company_name: result.data.company_name || "",
            address: result.data.address || "",
            city: result.data.city || "",
            state: result.data.state || "",
            postal_code: result.data.postal_code || "",
            status: result.data.status || "active",
          });
          dispatch(setError(null));
        } else {
          dispatch(setError(result.message || "Customer not found"));
        }
      } catch (error) {
        console.log(error);
      }
    };
    startTransition(() => {
      fetchCustomer();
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
    // Reset form data to original customer data
    if (customer) {
      setEditData({
        name: customer.name || "",
        email: customer.email || "",
        phone: customer.phone || "",
        profile_photo: null,
        gender: customer.gender || "male",
        type: customer.type || "industrial",
        date_of_birth: customer.date_of_birth || "",
        company_name: customer.company_name || "",
        address: customer.address || "",
        city: customer.city || "",
        state: customer.state || "",
        postal_code: customer.postal_code || "",
        status: customer.status || "active",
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
          formData.append(key, editData[key]);
        }
      });

      const response = await fetch(`${CUSTOMERS_API}/${id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        setCustomer(result.data);
        setIsEditing(false);
        Swal.fire({
          icon: "success",
          title: "Success",
          text: result.message || "Customer updated successfully",
        });
        dispatch(setError(null));
      } else {
        dispatch(
          setError(
            result.message || "Something went wrong when updating customer"
          )
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddressUpdate = (updatedAddresses: any[]) => {
    if (customer) {
      setCustomer({
        ...customer,
        addresses: updatedAddresses,
      });
    }
  };

  // Loading State
  if (isPending) {
    return (
      <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center justify-center space-x-3">
          <Loader2 className="h-8 w-8 text-orange-600 animate-spin" />
          <div className="text-lg font-semibold text-orange-800">
            Loading customer details...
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

  if (!viewCustomer) {
    return <Unauthorized requiredPermission="customer.view" />;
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
              Error Loading Customer
            </h3>
            <p className="text-red-600 font-medium">
              Unable to fetch Customer information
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

  // No Customer Found
  if (!customer) {
    return (
      <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 border-2 border-orange-200 rounded-2xl p-8 shadow-xl text-center">
        <div className="bg-orange-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
          <UserIcon className="h-10 w-10 text-orange-600" />
        </div>
        <h3 className="text-xl font-bold text-orange-800 mb-2">
          No Customer Found
        </h3>
        <p className="text-orange-600">
          The requested customer could not be found.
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
      <div className="bg-orange-600 p-6 text-white">
        <div className="flex items-center space-x-6">
          <div className="relative">
            {customer.profile_photo ? (
              <img
                src={customer.profile_photo}
                alt={customer.name}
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
                      profile_photo: e.target.files ? e.target.files[0] : null,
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
              className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white ${
                customer.status === "active" ? "bg-green-500" : "bg-red-500"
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
                <h1 className="text-2xl font-bold mb-1">{customer.name}</h1>
                <p className="text-orange-100 font-medium">{customer.email}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge className="h-4 w-4" />
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      customer.status === "active"
                        ? "bg-green-500 text-white"
                        : "bg-red-500 text-white"
                    }`}
                  >
                    {customer.status.toUpperCase()}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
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
              </>
            ) : (
              <>
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-orange-600" />
                  <span className="text-orange-800 font-medium">
                    {customer.email}
                  </span>
                </div>
                {customer.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-orange-600" />
                    <span className="text-orange-800 font-medium">
                      {customer.phone}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
          <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
            <UserIcon className="h-5 w-5" />
            <span>Personal Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isEditing ? (
              <>
                <EditInput
                  label="Date of Birth"
                  value={editData.date_of_birth}
                  onChange={(e) =>
                    setEditData({ ...editData, date_of_birth: e.target.value })
                  }
                  type="date"
                  placeholder="Select date of birth"
                />
                <div>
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
                </div>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Customer Type
                  </span>
                  <select
                    value={editData.type}
                    onChange={(e) =>
                      setEditData({ ...editData, type: e.target.value })
                    }
                    className="w-full mt-1 px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-4 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all duration-200 bg-white/70 hover:bg-white"
                  >
                    <option value="wholesaler">Wholesaler</option>
                    <option value="dealer">Dealer</option>
                  </select>
                </div>
                <EditInput
                  label="Company Name"
                  value={editData.company_name}
                  onChange={(e) =>
                    setEditData({ ...editData, company_name: e.target.value })
                  }
                  placeholder="Enter company name"
                />
              </>
            ) : (
              <>
                {customer.date_of_birth && (
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Date of Birth
                    </span>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-orange-600" />
                      <p className="text-orange-800 font-medium">
                        {formatDate(customer.date_of_birth)}
                      </p>
                    </div>
                  </div>
                )}
                {customer.gender && (
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Gender
                    </span>
                    <p className="text-orange-800 font-medium capitalize">
                      {customer.gender}
                    </p>
                  </div>
                )}
                {customer.type && (
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Customer Type
                    </span>
                    <p className="text-orange-800 font-medium capitalize">
                      {customer.type}
                    </p>
                  </div>
                )}
                {customer.company_name && (
                  <div>
                    <span className="text-sm font-semibold text-orange-600">
                      Company Name
                    </span>
                    <p className="text-orange-800 font-medium">
                      {customer.company_name}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Address Information */}
        <div className="bg-white/70 rounded-xl p-5 border border-orange-200">
          <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Address Information</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isEditing ? (
              <>
                <EditInput
                  label="Address"
                  value={editData.address}
                  onChange={(e) =>
                    setEditData({ ...editData, address: e.target.value })
                  }
                  placeholder="Enter address"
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
                  label="State"
                  value={editData.state}
                  onChange={(e) =>
                    setEditData({ ...editData, state: e.target.value })
                  }
                  placeholder="Enter state"
                />
                <EditInput
                  label="Postal Code"
                  value={editData.postal_code}
                  onChange={(e) =>
                    setEditData({ ...editData, postal_code: e.target.value })
                  }
                  placeholder="Enter postal code"
                />
              </>
            ) : (
              <>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Street Address
                  </span>
                  <p className="text-orange-800 font-medium">
                    {customer.address ? customer.address : "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    City
                  </span>
                  <p className="text-orange-800 font-medium">
                    {customer.city ? customer.city : "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    State
                  </span>
                  <p className="text-orange-800 font-medium">
                    {customer.state ? customer.state : "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-semibold text-orange-600">
                    Postal Code
                  </span>
                  <p className="text-orange-800 font-medium">
                    {customer.postal_code ? customer.postal_code : "N/A"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Additional Addresses */}
        <AdditionalAddresses
          addresses={customer.addresses || []}
          customerId={id}
          token={token}
          onAddressUpdate={handleAddressUpdate}
          canEdit={editCustomer}
        />

        {/* Footer */}
        <div className="text-center pt-4 border-t border-orange-200">
          <p className="text-sm text-orange-600">
            Member since {formatDate(customer.created_at)}
          </p>
        </div>

        {/* Action Buttons */}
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
                className="flex items-center space-x-2 px-6 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            editCustomer && (
              <button
                onClick={handleEdit}
                className="flex items-center space-x-2 px-6 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Customer</span>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewCustomer;
