// "use client";
// import React, { useState, useEffect } from "react";
// import {
//   Edit,
//   Save,
//   X,
//   ArrowLeft,
//   History,
//   Clock,
//   Plus,
//   Printer,
// } from "lucide-react";
// import { useRouter } from "next/navigation";
// import { IMakeProductStock } from "@/hooks/make-products/useMakeProductStock";
// import { MATERIAL_STOCKS_API } from "@/api/api";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import Swal from "sweetalert2";
// import CustomSelect from "@/components/shared/custom/CustomSelect";
// import { useInfiniteRawMaterial } from "@/hooks/make-products/useInfiniteRawMaterial";
// import { useInfiniteSuppliers } from "@/hooks/useInfiniteSuppliers";
// import { useInfiniteBrand } from "@/hooks/useInfiniteBrand";
// import { useInfiniteUnit } from "@/hooks/useInfiniteUnit";
// import CustomRadio from "@/components/shared/custom/CustomRadio";
// import useCheckPermission from "@/hooks/useCheckPermission";
// import Unauthorized from "@/components/auth/Unauthorized";
// import { formatCurrency } from "@/lib/fotmatCurrency";
// import {
//   AlertDialog,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { StockPaymentHistoryPrintModal } from "./StockPaymentHistoryPrintModal";
// import CustomInput from "@/components/shared/custom/CustomInput";

// const StatusBadge = ({ isPaid }: { isPaid: boolean }) => {
//   return (
//     <span
//       className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
//         isPaid
//           ? "bg-green-100 text-green-800 border border-green-200"
//           : "bg-orange-100 text-orange-800 border border-orange-200"
//       }`}
//     >
//       {isPaid ? "PAID" : "DUE"}
//     </span>
//   );
// };

// const ViewProductStock = ({ id }: { id: number }) => {
//   const router = useRouter();
//   const { checkAccess } = useCheckPermission();
//   const editStock = checkAccess("material-stock.update");
//   const viewStock = checkAccess("material-stock.view");
//   // const colorList = checkAccess("color.list");
//   // const categoryList = checkAccess("category.list");
//   // const brandList = checkAccess("brand.list");
//   const supplierList = checkAccess("supplier.list");
//   const unitList = checkAccess("measurement-unit.list");
//   const [stock, setStock] = useState<IMakeProductStock | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [isEditing, setIsEditing] = useState(false);
//   const [editData, setEditData] = useState<IMakeProductStock>(
//     {} as IMakeProductStock
//   );
//   const [importedQtyError, setImportedQtyError] = useState("");
//   const { token } = useSelector((state: RootState) => state.user);

//   // Payment History state
//   interface PaymentRecord {
//     id: number;
//     supplier: {
//       id: number;
//       name: string;
//       phone: string;
//       company_name: string;
//     };
//     stock: {
//       id: number;
//       raw_material: string;
//       imported_quantity: number;
//     };
//     date: string;
//     amount: string;
//     type: string;
//     cr: number;
//     dr: number;
//     outstanding: number;
//     opening_outstanding: number;
//     action_by: {
//       id: number;
//       name: string;
//       username: string;
//       phone: string;
//       email: string;
//     };
//     remarks: string;
//     created_at: string;
//   }

//   const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
//   const [paymentLoading, setPaymentLoading] = useState(false);
//   const [paymentPage, setPaymentPage] = useState(1);
//   const [paymentTotalPages, setPaymentTotalPages] = useState(1);
//   const [paymentTotal, setPaymentTotal] = useState(0);

//   // Due payment modal state
//   const [openDuePaymentModal, setOpenDuePaymentModal] = useState(false);
//   const [dueAmountInput, setDueAmountInput] = useState(0);
//   const [dueDateInput, setDueDateInput] = useState(
//     new Date().toISOString().split("T")[0]
//   );
//   const [duePaymentLoading, setDuePaymentLoading] = useState(false);
//   const [duePaymentError, setDuePaymentError] = useState("");

//   // Payment history print modal state
//   const [openPaymentHistoryPrint, setOpenPaymentHistoryPrint] = useState(false);

//   const {
//     rawMaterial,
//     hasMore: hasMoreMaterial,
//     loadMore: loadingMoreMaterial,
//     loading: loadingMaterial,
//   } = useInfiniteRawMaterial({});
//   useEffect(() => {
//     fetchStock();
//   }, [id, token]);
//   const {
//     suppliers,
//     hasMore: hasMoreSuppliers,
//     loadMore: loadingMoreSuppliers,
//     loading: loadingSuppliers,
//   } = useInfiniteSuppliers({ hasPermission: supplierList });
//   // const {
//   //   brands,
//   //   hasMore: hasMoreBrands,
//   //   loadMore: loadingMoreBrands,
//   //   loading: loadingBrands,
//   // } = useInfiniteBrand({ hasPermission: brandList });
//   const {
//     units,
//     hasMore: hasMoreUnits,
//     loadMore: loadingMoreUnits,
//     loading: loadingUnits,
//   } = useInfiniteUnit({ hasPermission: unitList });
//   useEffect(() => {
//     fetchStock();
//   }, [id, token]);

//   const fetchStock = async () => {
//     if (!viewStock) {
//       return;
//     }
//     try {
//       setLoading(true);
//       // Replace with your actual API endpoint
//       const response = await fetch(`${MATERIAL_STOCKS_API}/${id}`, {
//         method: "GET",
//         headers: {
//           "content-type": "application/json",
//           Accept: "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       const result = await response.json();

//       if (result.success) {
//         setStock(result.data);
//         setEditData(result.data);
//       } else {
//         setError("Failed to fetch stock data");
//       }
//     } catch (err) {
//       setError("Error fetching stock data");
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchPaymentHistory = async () => {
//     try {
//       setPaymentLoading(true);
//       const response = await fetch(
//         `${MATERIAL_STOCKS_API}/supplier/payments?stock_id=${id}&page=${paymentPage}&order_by=asc`,
//         {
//           method: "GET",
//           headers: {
//             "content-type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       const result = await response.json();

//       if (result.success) {
//         setPaymentHistory(result.data);
//         // Assuming API returns pagination info
//         if (result.meta) {
//           setPaymentTotalPages(result.meta.last_page || 1);
//           setPaymentTotal(result.meta.total || result.data.length);
//         } else {
//           setPaymentTotal(result.data.length);
//         }
//       }
//     } catch (err) {
//       console.error("Error fetching payment history:", err);
//     } finally {
//       setPaymentLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (viewStock && id) {
//       fetchPaymentHistory();
//     }
//   }, [id, paymentPage, token, viewStock]);

//   const handleEdit = () => {
//     setIsEditing(true);
//     setImportedQtyError("");
//   };

//   const handleCancel = () => {
//     setIsEditing(false);
//     setEditData(stock as IMakeProductStock);
//     setImportedQtyError("");
//   };

//   const handleSave = async () => {
//     try {
//       const response = await fetch(`${MATERIAL_STOCKS_API}/${id}`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(editData),
//       });

//       const result = await response.json();
//       if (result.success) {
//         setStock(result.data);
//         setEditData(result.data);
//         setIsEditing(false);
//         Swal.fire({
//           title: "Success",
//           text: result.message || "Stock updated successfully",
//           icon: "success",
//         });
//       } else {
//         setError("Failed to update stock");
//       }
//     } catch (err) {
//       setError("Error updating stock");
//       console.error(err);
//     }
//   };

//   const handleInputChange = (field: any, value: any) => {
//     setEditData((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//   };

//   const handleDuePayment = async () => {
//     setDuePaymentLoading(true);
//     setDuePaymentError("");
//     try {
//       const response = await fetch(`${MATERIAL_STOCKS_API}/${id}/due-payment`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           paid_amount: Number(dueAmountInput),
//           date: dueDateInput,
//         }),
//       });

//       const result = await response.json();
//       if (result.success) {
//         // Update stock data
//         setStock((prev) =>
//           prev
//             ? {
//                 ...prev,
//                 paid_amount: result.data.paid_amount,
//                 due_amount: result.data.due_amount,
//               }
//             : prev
//         );
//         setEditData((prev) => ({
//           ...prev,
//           paid_amount: result.data.paid_amount,
//           due_amount: result.data.due_amount,
//         }));

//         // Refresh payment history
//         fetchPaymentHistory();
//         Swal.fire({
//           title: "Success",
//           text: result.message || "Payment added successfully",
//           icon: "success",
//         });
//         setOpenDuePaymentModal(false);
//       } else {
//         // Swal.fire({
//         //   title: "Error",
//         //   text: result.message || "Failed to process payment",
//         //   icon: "error",
//         // });
//         setDuePaymentError(result.message || "Failed to process payment");
//         fetchStock();
//       }
//     } catch (error) {
//       console.error(error);
//       setDuePaymentError("Something went wrong");
//     } finally {
//       setDuePaymentLoading(false);
//     }
//   };

//   const formatDate = (dateString: any) => {
//     return new Date(dateString).toLocaleDateString();
//   };

//   const currentStatus =
//     !stock?.is_approved && !stock?.is_canceled
//       ? "Pending"
//       : stock?.is_canceled
//       ? "Canceled"
//       : "Approved";

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
//         <div className="bg-white p-8 rounded-lg shadow-lg">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
//           <p className="text-orange-600 mt-4">Loading stock details...</p>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
//         <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
//           <div className="text-red-500 text-center">
//             <p className="text-xl font-semibold mb-2">Error</p>
//             <p>{error}</p>
//             <button
//               onClick={() => {
//                 setIsEditing(false);
//                 fetchStock();
//               }}
//               className="mt-4 bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
//             >
//               Back
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (!viewStock) {
//     return <Unauthorized requiredPermission="material-stock.view" />;
//   }
//   if (!stock) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
//         <div className="bg-white p-8 rounded-lg shadow-lg">
//           <p className="text-orange-600">No stock data found</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen ">
//       <div className="">
//         {/* Header */}
//         <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//             <div className="flex items-center gap-4">
//               <button
//                 onClick={() => router.push("/make-product/stock")}
//                 className="flex items-center gap-2 text-orange-600 hover:text-orange-700 transition-colors"
//                 title="Back to stock list"
//               >
//                 <ArrowLeft className="w-5 h-5" />
//               </button>
//               <div>
//                 <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
//                   Stock Details
//                 </h1>
//                 <div>
//                   <p className="text-orange-600 font-medium">ID: #{stock.id}</p>
//                   <p className="text-orange-600 font-medium">
//                     Status: {currentStatus}
//                   </p>
//                 </div>
//               </div>
//             </div>
//             {editStock && (
//               <div className="flex gap-2">
//                 {/* Pay Due Button - shows only when due > 0 and canEdit */}
//                 {!isEditing &&
//                   !stock.is_canceled &&
//                   parseFloat(stock.due_amount) > 0 && (
//                     <button
//                       onClick={() => {
//                         setDueAmountInput(parseFloat(stock.due_amount));
//                         setOpenDuePaymentModal(true);
//                       }}
//                       className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
//                     >
//                       <Plus className="w-4 h-4" />
//                       Pay Due
//                     </button>
//                   )}

//                 {!isEditing ? (
//                   <button
//                     onClick={handleEdit}
//                     className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
//                   >
//                     <Edit className="w-4 h-4" />
//                     Edit
//                   </button>
//                 ) : (
//                   <div className="flex gap-2">
//                     <button
//                       onClick={handleSave}
//                       className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
//                     >
//                       <Save className="w-4 h-4" />
//                       Save
//                     </button>
//                     <button
//                       onClick={handleCancel}
//                       className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
//                     >
//                       <X className="w-4 h-4" />
//                       Cancel
//                     </button>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Main Content */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* Left Side - Stock Details */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Basic Information */}
//             <div className="bg-white rounded-lg shadow-lg p-6">
//               <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b border-orange-200 pb-2">
//                 Basic Information
//               </h2>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-600 mb-1">
//                     Raw Material
//                   </label>
//                   {isEditing ? (
//                     <CustomSelect
//                       options={rawMaterial.map((p) => ({
//                         label: p.name,
//                         value: String(p.id),
//                       }))}
//                       value={String(editData.raw_material_id)}
//                       onChange={(value) =>
//                         setEditData({
//                           ...editData,
//                           raw_material_id: Number(value),
//                         })
//                       }
//                       placeholder="Search material"
//                       onLoadMore={loadingMoreMaterial}
//                       hasMore={hasMoreMaterial}
//                       loading={loadingMaterial}
//                     />
//                   ) : (
//                     <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                       {stock.raw_material}
//                     </p>
//                   )}
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-600 mb-1">
//                     Supplier
//                   </label>
//                   {isEditing ? (
//                     <CustomSelect
//                       options={suppliers.map((p) => ({
//                         label: p.name,
//                         value: String(p.id),
//                       }))}
//                       value={String(editData.supplier_id)}
//                       onChange={(value) =>
//                         setEditData({ ...editData, supplier_id: Number(value) })
//                       }
//                       placeholder="Search supplier"
//                       onLoadMore={loadingMoreSuppliers}
//                       hasMore={hasMoreSuppliers}
//                       loading={loadingSuppliers}
//                     />
//                   ) : (
//                     <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                       {stock.supplier}
//                     </p>
//                   )}
//                 </div>

//                 {/* <div>
//                 <label className="block text-sm font-medium text-gray-600 mb-1">
//                   Brand
//                 </label>
//                 {isEditing ? (
//                   <CustomSelect
//                     options={brands.map((p) => ({
//                       label: p.name,
//                       value: String(p.id),
//                     }))}
//                     value={String(editData.brand_id)}
//                     onChange={(value) =>
//                       setEditData({ ...editData, brand_id: Number(value) })
//                     }
//                     placeholder="Search brand"
//                     onLoadMore={loadingMoreBrands}
//                     hasMore={hasMoreBrands}
//                     loading={loadingBrands}
//                   />
//                 ) : (
//                   <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                     {stock.brand}
//                   </p>
//                 )}
//               </div> */}

//                 <div>
//                   <label className="block text-sm font-medium text-gray-600 mb-1">
//                     Measurement Unit
//                   </label>
//                   {isEditing ? (
//                     <CustomSelect
//                       options={units.map((p) => ({
//                         label: p.name,
//                         value: String(p.id),
//                       }))}
//                       value={String(editData.measurement_unit_id)}
//                       onChange={(value) =>
//                         setEditData({
//                           ...editData,
//                           measurement_unit_id: Number(value),
//                         })
//                       }
//                       placeholder="Search units"
//                       onLoadMore={loadingMoreUnits}
//                       hasMore={hasMoreUnits}
//                       loading={loadingUnits}
//                     />
//                   ) : (
//                     <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                       {stock.measurement_unit}
//                     </p>
//                   )}
//                 </div>

//                 {/* <div>
//                 <label className="block text-sm font-medium text-gray-600 mb-1">
//                   Status
//                 </label>
//                 {isEditing ? (
//                   <CustomRadio
//                     onChange={(e) => setEditData({ ...editData, status: e })}
//                     options={[
//                       { label: "Available", value: "available" },
//                       { label: "Expired", value: "expired" },
//                       { label: "Reserved", value: "reserved" },
//                     ]}
//                     value={editData.status || ""}
//                     name="status"
//                   />
//                 ) : (
//                   <span
//                     className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${stock.status === "available"
//                       ? "bg-green-100 text-green-800"
//                       : stock.status === "expired"
//                         ? "bg-red-100 text-red-800"
//                         : "bg-yellow-100 text-yellow-800"
//                       }`}
//                   >
//                     {stock.status.charAt(0).toUpperCase() +
//                       stock.status.slice(1)}
//                   </span>
//                 )}
//               </div> */}
//               </div>
//             </div>

//             {/* Inventory Details */}
//             <div className="bg-white rounded-lg shadow-lg p-6">
//               <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b border-orange-200 pb-2">
//                 Inventory Details
//               </h2>
//               <div className="space-y-4">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Batch No
//                     </label>
//                     {isEditing ? (
//                       <input
//                         type="text"
//                         value={editData.batch_no || ""}
//                         onChange={(e) =>
//                           handleInputChange("batch_no", e.target.value)
//                         }
//                         className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                       />
//                     ) : (
//                       <p className="text-gray-800 bg-orange-50 p-3 rounded-lg break-all">
//                         {stock.batch_no}
//                       </p>
//                     )}
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Invoice No
//                     </label>
//                     {isEditing ? (
//                       <input
//                         type="text"
//                         value={editData.invoice_no || ""}
//                         onChange={(e) =>
//                           handleInputChange("invoice_no", e.target.value)
//                         }
//                         className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                       />
//                     ) : (
//                       <p className="text-gray-800 bg-orange-50 p-3 rounded-lg break-all">
//                         {stock.invoice_no}
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Imported Quantity
//                     </label>
//                     {isEditing ? (
//                       <div>
//                         <input
//                           type="number"
//                           disabled
//                           value={editData.imported_quantity || ""}
//                           min={stock.imported_quantity}
//                           onChange={(e) => {
//                             setEditData({
//                               ...editData,
//                               imported_quantity: Number(e.target.value),
//                             });
//                             setImportedQtyError("");
//                           }}
//                           onBlur={(e) => {
//                             const newImportedQty = Number(e.target.value);
//                             if (
//                               newImportedQty < Number(stock.imported_quantity)
//                             ) {
//                               setImportedQtyError(
//                                 `Quantity cannot be less than ${stock.imported_quantity}`
//                               );
//                               setEditData({
//                                 ...editData,
//                                 imported_quantity: Number(
//                                   stock.imported_quantity
//                                 ),
//                               });
//                               return;
//                             }
//                             const qtyDifference =
//                               newImportedQty - Number(stock.imported_quantity);
//                             const newAvailableQty =
//                               Number(stock.available_quantity) + qtyDifference;
//                             const newTotalPrice =
//                               newImportedQty * Number(editData.unit_price);
//                             setEditData({
//                               ...editData,
//                               imported_quantity: newImportedQty,
//                               available_quantity: newAvailableQty,
//                               total_price: newTotalPrice.toString(),
//                               due_amount: (
//                                 newTotalPrice - Number(editData.paid_amount)
//                               ).toString(),
//                             });
//                             setImportedQtyError("");
//                           }}
//                           className={`w-full disabled:cursor-not-allowed p-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
//                             importedQtyError
//                               ? "border-red-500"
//                               : "border-orange-200"
//                           }`}
//                         />
//                         {importedQtyError && (
//                           <p className="text-sm text-red-500 mt-1">
//                             {importedQtyError}
//                           </p>
//                         )}
//                       </div>
//                     ) : (
//                       <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                         {stock.imported_quantity}
//                       </p>
//                     )}
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Available Quantity
//                     </label>
//                     {isEditing ? (
//                       <input
//                         type="number"
//                         disabled
//                         value={editData.available_quantity || ""}
//                         onChange={(e) =>
//                           handleInputChange(
//                             "available_quantity",
//                             e.target.value
//                           )
//                         }
//                         className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:cursor-not-allowed"
//                       />
//                     ) : (
//                       <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                         {stock.available_quantity}
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Imported Date
//                     </label>
//                     {isEditing ? (
//                       <input
//                         type="date"
//                         value={editData.imported_date || ""}
//                         onChange={(e) =>
//                           handleInputChange("imported_date", e.target.value)
//                         }
//                         className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                       />
//                     ) : (
//                       <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                         {formatDate(stock.imported_date)}
//                       </p>
//                     )}
//                   </div>

//                   {/* <div>
//                   <label className="block text-sm font-medium text-gray-600 mb-1">
//                     Expired Date
//                   </label>
//                   {isEditing ? (
//                     <input
//                       type="date"
//                       value={editData.expired_date || ""}
//                       onChange={(e) =>
//                         handleInputChange("expired_date", e.target.value)
//                       }
//                       className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                     />
//                   ) : (
//                     <p className="text-gray-800 bg-orange-50 p-3 rounded-lg">
//                       {formatDate(stock.expired_date)}
//                     </p>
//                   )}
//                 </div> */}
//                 </div>
//               </div>
//             </div>

//             {/* Financial Information */}
//             <div className="bg-white rounded-lg shadow-lg p-6">
//               <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b border-orange-200 pb-2">
//                 Financial Information
//               </h2>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-600 mb-1">
//                     Unit Price
//                   </label>
//                   {isEditing ? (
//                     <input
//                       type="number"
//                       step="0.01"
//                       disabled
//                       value={Number(editData.unit_price) || ""}
//                       onChange={(e) => {
//                         const newUnitPrice = Number(e.target.value);
//                         const newTotalPrice =
//                           newUnitPrice * Number(editData.imported_quantity);
//                         setEditData({
//                           ...editData,
//                           unit_price: newUnitPrice.toString(),
//                           total_price: newTotalPrice.toString(),
//                           due_amount: (
//                             newTotalPrice - Number(editData.paid_amount)
//                           ).toString(),
//                         });
//                       }}
//                       className="w-full disabled:cursor-not-allowed p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                     />
//                   ) : (
//                     <p className="text-gray-800 bg-orange-50 p-3 rounded-lg font-semibold text-lg">
//                       {formatCurrency(stock.unit_price)}
//                     </p>
//                   )}
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-600 mb-1">
//                     Total Price
//                   </label>
//                   {isEditing ? (
//                     <input
//                       type="number"
//                       step="0.01"
//                       disabled
//                       value={Number(editData.total_price) || ""}
//                       onChange={(e) =>
//                         handleInputChange("total_price", e.target.value)
//                       }
//                       className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:cursor-not-allowed"
//                     />
//                   ) : (
//                     <p className="text-gray-800 bg-orange-50 p-3 rounded-lg font-semibold text-lg">
//                       {formatCurrency(stock.total_price)}
//                     </p>
//                   )}
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Paid Amount
//                     </label>
//                     {isEditing ? (
//                       <input
//                         type="number"
//                         step="0.01"
//                         disabled
//                         value={Number(editData.paid_amount) || ""}
//                         onChange={(e) => {
//                           const newPaidAmount = Number(e.target.value);
//                           if (newPaidAmount > Number(editData.total_price)) {
//                             setEditData({
//                               ...editData,
//                               paid_amount: Number(
//                                 editData.total_price
//                               ).toString(),
//                               due_amount: "0",
//                             });
//                             return;
//                           }
//                           setEditData({
//                             ...editData,
//                             paid_amount: newPaidAmount.toString(),
//                             due_amount: (
//                               Number(editData.total_price) - newPaidAmount
//                             ).toString(),
//                           });
//                         }}
//                         className="w-full disabled:cursor-not-allowed p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
//                       />
//                     ) : (
//                       <p className="text-gray-800 bg-green-50 p-3 rounded-lg font-medium">
//                         {formatCurrency(stock.paid_amount)}
//                       </p>
//                     )}
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Due Amount
//                     </label>
//                     {isEditing ? (
//                       <input
//                         type="number"
//                         step="0.01"
//                         disabled
//                         value={Number(editData.due_amount) || ""}
//                         onChange={(e) =>
//                           handleInputChange("due_amount", e.target.value)
//                         }
//                         className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 disabled:cursor-not-allowed"
//                       />
//                     ) : (
//                       <div className="flex flex-col gap-2">
//                         <div className="flex items-center gap-2">
//                           <StatusBadge
//                             isPaid={parseFloat(stock.due_amount) === 0}
//                           />
//                           {editStock &&
//                             !stock.is_canceled &&
//                             parseFloat(stock.due_amount) > 0 && (
//                               <Button
//                                 variant="primary"
//                                 size="icon"
//                                 className="h-5 w-5 text-white hover:bg-orange-50 cursor-pointer"
//                                 onClick={() => {
//                                   setDueAmountInput(
//                                     parseFloat(stock.due_amount)
//                                   );
//                                   setOpenDuePaymentModal(true);
//                                 }}
//                               >
//                                 <Plus />
//                               </Button>
//                             )}
//                         </div>
//                         {parseFloat(stock.due_amount) > 0 && (
//                           <p className="text-sm font-semibold text-gray-900">
//                             {formatCurrency(stock.due_amount)}
//                           </p>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Reference Note */}
//             <div className="bg-white rounded-lg shadow-lg p-6">
//               <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b border-orange-200 pb-2">
//                 Reference Note
//               </h2>
//               {isEditing ? (
//                 <textarea
//                   value={editData.reference_note || ""}
//                   onChange={(e) =>
//                     handleInputChange("reference_note", e.target.value)
//                   }
//                   rows={4}
//                   className="w-full p-3 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
//                   placeholder="Add reference note..."
//                 />
//               ) : (
//                 <p className="text-gray-800 bg-orange-50 p-3 rounded-lg min-h-[100px]">
//                   {stock.reference_note || "No reference note available"}
//                 </p>
//               )}

//               <div className="mt-4 pt-4 border-t border-orange-200">
//                 <div className="flex flex-col sm:flex-row sm:justify-between gap-2 text-sm text-gray-500">
//                   <span>Created: {formatDate(stock.created_at)}</span>
//                   <span>Updated: {formatDate(stock.updated_at)}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//           {/* End of Left Side */}

//           {/* Payment History */}
//           <div className="bg-white rounded-lg shadow-lg p-6">
//             <div className="flex items-center justify-between mb-4">
//               <h2 className="text-xl font-semibold text-gray-800 border-b border-orange-200 pb-2 flex items-center gap-2">
//                 <History className="w-5 h-5 text-orange-600" />
//                 Payment History
//               </h2>

//               <button
//                 onClick={() => setOpenPaymentHistoryPrint(true)}
//                 className="px-3 py-1.5 text-sm bg-orange-600 text-white rounded hover:bg-orange-700 flex items-center gap-2"
//               >
//                 <Printer size={16} />
//                 Print
//               </button>
//             </div>

//             {paymentLoading ? (
//               <div className="space-y-3">
//                 {[1, 2, 3].map((i) => (
//                   <div key={i} className="animate-pulse">
//                     <div className="h-20 bg-gray-200 rounded-lg"></div>
//                   </div>
//                 ))}
//               </div>
//             ) : paymentHistory.length === 0 ? (
//               <p className="text-sm text-gray-500 text-center py-8">
//                 No payment history available
//               </p>
//             ) : (
//               <>
//                 <div className="space-y-3 h-[calc(100vh-400px)] overflow-y-auto">
//                   {paymentHistory.map((payment) => (
//                     <div
//                       key={payment.id}
//                       className="border border-gray-200 rounded-lg p-4 hover:border-orange-300 transition-colors"
//                     >
//                       <div className="flex items-start justify-between mb-2">
//                         <h3 className="text-sm font-semibold text-gray-900">
//                           {payment.remarks}
//                         </h3>
//                         {payment.amount && Number(payment.amount) > 0 && (
//                           <span className="text-sm font-bold text-orange-600">
//                             {formatCurrency(payment.amount)}
//                           </span>
//                         )}
//                       </div>

//                       <div className="text-xs text-gray-600 mb-2 space-y-1">
//                         <p>
//                           <span className="font-medium">Supplier:</span>{" "}
//                           {payment.supplier.name}
//                         </p>
//                         <p>
//                           <span className="font-medium">Email:</span>{" "}
//                           {payment.supplier.company_name || "N/A"}
//                         </p>
//                         <p>
//                           <span className="font-medium">Phone:</span>{" "}
//                           {payment.supplier.phone}
//                         </p>
//                       </div>

//                       <div className="flex items-center gap-1 text-xs text-gray-500">
//                         <Clock className="w-3 h-3" />
//                         {formatDate(payment.created_at)} at{" "}
//                         {new Date(payment.created_at).toLocaleTimeString(
//                           "en-US",
//                           { hour: "2-digit", minute: "2-digit" }
//                         )}{" "}
//                         <span
//                           title={`${payment.action_by.name}\n${payment.action_by.email}\n${payment.action_by.phone}`}
//                           className="text-blue-500 hover:underline cursor-pointer"
//                         >
//                           By: {payment.action_by.name}
//                         </span>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 {/* Pagination */}
//                 {paymentTotalPages > 1 && (
//                   <div className="mt-4 flex items-center justify-between border-t pt-4">
//                     <button
//                       onClick={() =>
//                         setPaymentPage((prev) => Math.max(1, prev - 1))
//                       }
//                       disabled={paymentPage === 1}
//                       className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       Previous
//                     </button>
//                     <span className="text-sm text-gray-600">
//                       Page {paymentPage} of {paymentTotalPages}
//                     </span>
//                     <button
//                       onClick={() =>
//                         setPaymentPage((prev) =>
//                           Math.min(paymentTotalPages, prev + 1)
//                         )
//                       }
//                       disabled={paymentPage === paymentTotalPages}
//                       className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                     >
//                       Next
//                     </button>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         </div>

//         {/* Due Payment Modal */}
//         <AlertDialog
//           open={openDuePaymentModal}
//           onOpenChange={setOpenDuePaymentModal}
//         >
//           <AlertDialogContent className="border-orange-300">
//             <AlertDialogHeader>
//               <AlertDialogTitle className="text-orange-700">
//                 Pay Due Amount
//               </AlertDialogTitle>
//             </AlertDialogHeader>

//             <div className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Amount
//                 </label>
//                 <CustomInput
//                   // type="number"
//                   value={dueAmountInput === 0 ? "" : dueAmountInput.toString()}
//                   // onChange={(e) => setDueAmountInput(Number(e.target.value))}
//                   onChange={(e) => {
//                     if (isNaN(Number(e.target.value))) {
//                       return;
//                     }
//                     setDueAmountInput(
//                       Number(
//                         Number(e.target.value) > Number(editData.due_amount)
//                           ? Number(editData.due_amount)
//                           : e.target.value
//                       )
//                     );
//                   }}
//                   placeholder="Enter payment amount"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Payment Date
//                 </label>
//                 <Input
//                   type="date"
//                   value={dueDateInput}
//                   onChange={(e) => setDueDateInput(e.target.value)}
//                   className="border-orange-300 focus-visible:ring-orange-500"
//                 />
//               </div>
//             </div>

//             {duePaymentError && (
//               <p className="text-sm text-red-500">{duePaymentError}</p>
//             )}

//             <AlertDialogFooter className="mt-4">
//               <AlertDialogCancel>Cancel</AlertDialogCancel>
//               <Button
//                 disabled={duePaymentLoading || dueAmountInput <= 0}
//                 className="bg-orange-600 hover:bg-orange-700 text-white"
//                 onClick={handleDuePayment}
//               >
//                 {duePaymentLoading ? "Processing..." : "Submit Payment"}
//               </Button>
//             </AlertDialogFooter>
//           </AlertDialogContent>
//         </AlertDialog>

//         {/* Payment History Print Modal */}
//         {stock && (
//           <StockPaymentHistoryPrintModal
//             isOpen={openPaymentHistoryPrint}
//             onClose={() => setOpenPaymentHistoryPrint(false)}
//             stockId={id}
//             token={token!}
//             totalRecords={paymentTotal}
//             stockInfo={{
//               raw_material: stock.raw_material,
//               supplier: stock.supplier,
//               batch_no: stock.batch_no,
//             }}
//             themeColor="#f97316"
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// export default ViewProductStock;

"use client";
import React, { useState, useEffect } from "react";
import {
  Edit,
  Save,
  X,
  ArrowLeft,
  History,
  Clock,
  Plus,
  Printer,
  PackageCheck,
  Activity,
  User,
  Hash,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { MATERIAL_STOCKS_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import Swal from "sweetalert2";
import CustomSelect from "@/components/shared/custom/CustomSelect";
import { useInfiniteRawMaterial } from "@/hooks/make-products/useInfiniteRawMaterial";
import { useInfiniteSuppliers } from "@/hooks/useInfiniteSuppliers";
import { useInfiniteUnit } from "@/hooks/useInfiniteUnit";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import { formatCurrency } from "@/lib/fotmatCurrency";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StockPaymentHistoryPrintModal } from "./StockPaymentHistoryPrintModal";
import CustomInput from "@/components/shared/custom/CustomInput";
import Link from "next/link";

// Updated Interface to include new API fields
export interface IMakeProductStock {
  id: number;
  raw_material_id: number;
  raw_material: string;
  supplier_id: number;
  supplier: string;
  measurement_unit_id: number;
  measurement_unit: string;
  batch_no: string;
  invoice_no: string | null;
  imported_quantity: string | number;
  available_quantity: string | number;
  total_used_quantity: number; // New Field
  unit_price: string;
  total_price: string;
  imported_date: string;
  paid_amount: string;
  due_amount: string;
  status: string;
  reference_note: string | null;
  is_approved: boolean;
  is_canceled: boolean;
  created_at: string;
  updated_at: string;
  usages: {
    // New Array
    id: number;
    consumed_quantity: string;
    manufactured_at: string;
    batch_no: string;
    product: string;
    product_id: number;
    manufacture_id: number;
    manufactured_by: string;
    created_at: string;
  }[];
}

const StatusBadge = ({ isPaid }: { isPaid: boolean }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
      isPaid
        ? "bg-green-100 text-green-800 border border-green-200"
        : "bg-orange-100 text-orange-800 border border-orange-200"
    }`}
  >
    {isPaid ? "PAID" : "DUE"}
  </span>
);

const ViewProductStock = ({ id }: { id: number }) => {
  const router = useRouter();
  const { checkAccess } = useCheckPermission();
  const editStock = checkAccess("material-stock.update");
  const viewStock = checkAccess("material-stock.view");
  const supplierList = checkAccess("supplier.list");
  const unitList = checkAccess("measurement-unit.list");

  const [stock, setStock] = useState<IMakeProductStock | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<IMakeProductStock>(
    {} as IMakeProductStock,
  );
  const [importedQtyError, setImportedQtyError] = useState("");
  const { token } = useSelector((state: RootState) => state.user);

  // Payment History state
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentPage, setPaymentPage] = useState(1);
  const [paymentTotalPages, setPaymentTotalPages] = useState(1);
  const [paymentTotal, setPaymentTotal] = useState(0);

  // Modals
  const [openDuePaymentModal, setOpenDuePaymentModal] = useState(false);
  const [dueAmountInput, setDueAmountInput] = useState(0);
  const [dueDateInput, setDueDateInput] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [duePaymentLoading, setDuePaymentLoading] = useState(false);
  const [duePaymentError, setDuePaymentError] = useState("");
  const [openPaymentHistoryPrint, setOpenPaymentHistoryPrint] = useState(false);

  const {
    rawMaterial,
    hasMore: hasMoreMaterial,
    loadMore: loadingMoreMaterial,
    loading: loadingMaterial,
  } = useInfiniteRawMaterial({});
  const {
    suppliers,
    hasMore: hasMoreSuppliers,
    loadMore: loadingMoreSuppliers,
    loading: loadingSuppliers,
  } = useInfiniteSuppliers({ hasPermission: supplierList });
  const {
    units,
    hasMore: hasMoreUnits,
    loadMore: loadingMoreUnits,
    loading: loadingUnits,
  } = useInfiniteUnit({ hasPermission: unitList });

  const fetchStock = async () => {
    if (!viewStock) return;
    try {
      setLoading(true);
      const response = await fetch(`${MATERIAL_STOCKS_API}/${id}`, {
        headers: {
          "content-type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.success) {
        setStock(result.data);
        setEditData(result.data);
      }
    } catch (err) {
      setError("Error fetching stock data");
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      setPaymentLoading(true);
      const response = await fetch(
        `${MATERIAL_STOCKS_API}/supplier/payments?stock_id=${id}&page=${paymentPage}&order_by=asc`,
        {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const result = await response.json();
      if (result.success) {
        setPaymentHistory(result.data);
        setPaymentTotalPages(result.meta?.last_page || 1);
        setPaymentTotal(result.meta?.total || result.data.length);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPaymentLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, [id, token]);
  useEffect(() => {
    if (viewStock && id) fetchPaymentHistory();
  }, [id, paymentPage, token, viewStock]);

  const handleInputChange = (field: keyof IMakeProductStock, value: any) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`${MATERIAL_STOCKS_API}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editData),
      });
      const result = await response.json();
      if (result.success) {
        setStock(result.data);
        setIsEditing(false);
        Swal.fire("Success", "Stock updated successfully", "success");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuePayment = async () => {
    setDuePaymentLoading(true);
    try {
      const response = await fetch(`${MATERIAL_STOCKS_API}/${id}/due-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paid_amount: Number(dueAmountInput),
          date: dueDateInput,
        }),
      });
      const result = await response.json();
      if (result.success) {
        fetchStock();
        fetchPaymentHistory();
        setOpenDuePaymentModal(false);
        Swal.fire("Success", "Payment added", "success");
      } else {
        setDuePaymentError(result.message);
      }
    } finally {
      setDuePaymentLoading(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString();

  if (loading)
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  if (!viewStock)
    return <Unauthorized requiredPermission="material-stock.view" />;
  if (!stock) return <div className="p-8 text-center">No stock data found</div>;

  return (
    <div className="min-h-screen p-2 sm:p-4">
      {/* Header Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/make-product/stock")}
              className="text-gray-500"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Material Stock Details
              </h1>
              <div className="flex gap-3 text-sm mt-1">
                <span className="text-orange-600 font-medium">
                  Batch: {stock.batch_no}
                </span>
                <span className="text-gray-400">|</span>
                <span
                  className={`font-medium ${stock.is_approved ? "text-green-600" : "text-yellow-600"}`}
                >
                  {stock.is_canceled
                    ? "Canceled"
                    : stock.is_approved
                      ? "Approved"
                      : "Pending"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            {!isEditing &&
              !stock.is_canceled &&
              parseFloat(stock.due_amount) > 0 && (
                <Button
                  onClick={() => setOpenDuePaymentModal(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="w-4 h-4 mr-2" /> Pay Due
                </Button>
              )}
            {editStock &&
              (!isEditing ? (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  <Edit className="w-4 h-4 mr-2" /> Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    onClick={handleSave}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Save className="w-4 h-4 mr-2" /> Save
                  </Button>
                  <Button onClick={() => setIsEditing(false)} variant="outline">
                    <X className="w-4 h-4 mr-2" /> Cancel
                  </Button>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Core Info */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-orange-500" /> General
                Info
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500">
                    Raw Material
                  </label>
                  {isEditing ? (
                    <CustomSelect
                      options={rawMaterial.map((p) => ({
                        label: p.name,
                        value: String(p.id),
                      }))}
                      value={String(editData.raw_material_id)}
                      onChange={(val) =>
                        handleInputChange("raw_material_id", Number(val))
                      }
                    />
                  ) : (
                    <p className="text-gray-900 font-medium">
                      {stock.raw_material}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500">
                    Supplier
                  </label>
                  <p className="text-gray-900 font-medium">{stock.supplier}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-500">
                      Unit
                    </label>
                    <p className="text-gray-900 font-medium">
                      {stock.measurement_unit}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500">
                      Imported Date
                    </label>
                    <p className="text-gray-900 font-medium">
                      {formatDate(stock.imported_date)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Inventory Status Card - UPDATED with Usage */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-orange-500" /> Inventory
                Status
              </h2>
              <div className="grid grid-cols-1 gap-4">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm text-blue-700 font-medium">
                    Imported Quantity
                  </span>
                  <span className="text-lg font-bold text-blue-900">
                    {stock.imported_quantity}
                  </span>
                </div>
                {/* NEW TOTAL USED FIELD */}
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="text-sm text-red-700 font-medium">
                    Total Used Quantity
                  </span>
                  <span className="text-lg font-bold text-red-900">
                    {stock.total_used_quantity}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm text-green-700 font-medium">
                    Available Quantity
                  </span>
                  <span className="text-lg font-bold text-green-900">
                    {stock.available_quantity}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Financials Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
              Financial Summary
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-xs text-gray-500">Unit Price</label>
                <p className="font-bold text-gray-900">
                  {formatCurrency(stock.unit_price)}
                </p>
              </div>
              <div>
                <label className="text-xs text-gray-500">Total Price</label>
                <p className="font-bold text-gray-900">
                  {formatCurrency(stock.total_price)}
                </p>
              </div>
              <div>
                <label className="text-xs text-gray-500">Paid</label>
                <p className="font-bold text-green-600">
                  {formatCurrency(stock.paid_amount)}
                </p>
              </div>
              <div>
                <label className="text-xs text-gray-500">Balance Due</label>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-red-600">
                    {formatCurrency(stock.due_amount)}
                  </p>
                  <StatusBadge isPaid={parseFloat(stock.due_amount) === 0} />
                </div>
              </div>
            </div>
          </div>

          {/* Reference Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <label className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2 block">
              Notes / Remarks
            </label>
            {isEditing ? (
              <textarea
                className="w-full p-3 border rounded-lg focus:ring-1 focus:ring-orange-500"
                rows={3}
                value={editData.reference_note || ""}
                onChange={(e) =>
                  handleInputChange("reference_note", e.target.value)
                }
              />
            ) : (
              <p className="text-gray-700 italic">
                {stock.reference_note || "No reference notes provided."}
              </p>
            )}
          </div>
        </div>

        {/* Right Column - Logs & Histories */}
        <div className="lg:col-span-4 space-y-6">
          {/* USAGE HISTORY CARD - NEW */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[400px]">
            <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-orange-50/30 rounded-t-xl">
              <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <Activity className="w-4 h-4 text-orange-600" /> Consumption Log
              </h2>
              <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full font-bold">
                {stock?.usages?.length} Entries
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {stock?.usages?.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
                  <PackageCheck className="w-8 h-8 mb-2" />
                  <p className="text-xs">No consumption recorded yet</p>
                </div>
              ) : (
                stock?.usages?.map((usage) => (
                  <div
                    key={usage.id}
                    className="p-3 rounded-lg border border-gray-100 hover:border-orange-200 transition-colors bg-white shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-sm font-bold text-gray-900">
                        {usage.product}
                      </p>
                      <span className="text-xs font-black text-orange-600">
                        -{usage.consumed_quantity}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <Link
                        href={`/make-product/finished-product/${usage.manufacture_id}`}
                        className="flex items-center gap-1.5 text-[11px] text-gray-500"
                      >
                        <Hash className="w-3 h-3" />{" "}
                        <span>Batch: {usage.batch_no}</span>
                      </Link>
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                        <User className="w-3 h-3" />{" "}
                        <span>By: {usage.manufactured_by}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-2">
                        <Clock className="w-3 h-3" />{" "}
                        <span>{formatDate(usage.manufactured_at)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* PAYMENT HISTORY CARD */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[400px]">
            <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50 rounded-t-xl">
              <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <History className="w-4 h-4 text-gray-600" /> Payment History
              </h2>
              <div
                className="w-fit"
                onClick={() => setOpenPaymentHistoryPrint(true)}
              >
                <Button variant="ghost" className=" text-gray-400">
                  <Printer />
                  Print
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {paymentLoading ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-16 bg-gray-100 rounded"></div>
                  <div className="h-16 bg-gray-100 rounded"></div>
                </div>
              ) : paymentHistory.length === 0 ? (
                <p className="text-center text-xs text-gray-400 py-10">
                  No payments found
                </p>
              ) : (
                paymentHistory.map((payment) => (
                  <div
                    key={payment.id}
                    className="p-3 rounded-lg border border-gray-50 bg-gray-50/30"
                  >
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">
                        {payment.remarks}
                      </span>
                      <span className="font-bold text-green-700">
                        {formatCurrency(payment.amount)}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400">
                      {formatDate(payment.created_at)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Re-used Modals remain same but functional */}
      <AlertDialog
        open={openDuePaymentModal}
        onOpenChange={setOpenDuePaymentModal}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pay Due Amount</AlertDialogTitle>
          </AlertDialogHeader>
          <div className="space-y-4 py-2">
            <CustomInput
              label="Payment Amount"
              value={dueAmountInput.toString()}
              onChange={(e) =>
                setDueAmountInput(
                  Math.min(Number(e.target.value), Number(stock.due_amount)),
                )
              }
              placeholder="0.00"
            />
            <div>
              <label className="text-xs font-bold mb-1 block">Date</label>
              <Input
                type="date"
                value={dueDateInput}
                onChange={(e) => setDueDateInput(e.target.value)}
              />
            </div>
            {duePaymentError && (
              <p className="text-xs text-red-500">{duePaymentError}</p>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              disabled={duePaymentLoading || dueAmountInput <= 0}
              onClick={handleDuePayment}
              className="bg-orange-600"
            >
              {duePaymentLoading ? "Processing..." : "Confirm Payment"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {stock && (
        <StockPaymentHistoryPrintModal
          isOpen={openPaymentHistoryPrint}
          onClose={() => setOpenPaymentHistoryPrint(false)}
          stockId={id}
          token={token!}
          totalRecords={paymentTotal}
          stockInfo={{
            raw_material: stock.raw_material,
            supplier: stock.supplier,
            batch_no: stock.batch_no,
          }}
          themeColor="#f97316"
        />
      )}
    </div>
  );
};

export default ViewProductStock;
