// "use client";
// import React, { useEffect, useState } from "react";
// import { Calendar } from "lucide-react";
// import CustomSelect from "@/components/shared/custom/CustomSelect";
// import { useInfiniteUnit } from "@/hooks/useInfiniteUnit";
// import { useInfiniteSuppliers } from "@/hooks/useInfiniteSuppliers";
// import RawMaterialForm from "./RawMaterialForm";
// import ExternalForm from "./ExternalForm";
// import Calculation from "./Calculation";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import CustomPagination from "@/components/shared/custom/CustomPagination";
// import { PRODUCT_MANUFACTURE_API } from "@/api/api";
// import { useProducts } from "@/hooks/inventory/useProducts";
// import useCheckPermission from "@/hooks/useCheckPermission";

// // Update RawMaterial interface
// export interface RawMaterial {
//   raw_material_id: number;
//   raw_material_name: string;
//   material_stock_id: number;
//   material_stock_batch?: string;
//   consumed_quantity: number;
//   stock_price: string;
//   type: string;
// }

// export interface External {
//   raw_material_id: number;
//   raw_material_name: string;
//   material_stock_id: number;
//   material_stock_batch?: string;
//   consumed_quantity: number;
//   stock_price: string;
//   type: string;
// }

// const EditFinishedProduct = ({ id }: { id: number }) => {
//   const [step, setStep] = useState(1);
//   const { checkAccess } = useCheckPermission();
//   const listProducts = checkAccess("product.list");
//   const listSuppliers = checkAccess("supplier.list");
//   const listUnit = checkAccess("measurement-unit.list");
//   const {
//     data: products,
//     total,
//     perPage,
//     page,
//     setPage,
//     loading: productLoading,
//     filters,
//     setFilters,
//   } = useProducts({ hasPermission: listProducts });

//   const {
//     units,
//     loadMore: loadMoreUnit,
//     hasMore: hasMoreUnits,
//     loading: unitLoading,
//   } = useInfiniteUnit({ hasPermission: listUnit });
//   const {
//     suppliers,
//     loadMore: loadMoreSupplier,
//     hasMore: hasMoreSuppliers,
//     loading: supplierLoading,
//   } = useInfiniteSuppliers({ hasPermission: listSuppliers });

//   const [selectedFinishedProduct, setSelectedFinishedProduct] =
//     useState<any>(null);
//   const [unit, setUnit] = useState<{ name: string; id: string } | null>(null);
//   const [batch, setBatch] = useState<string>("");
//   const [itemQuantity, setItemQuantity] = useState<string>("");
//   const [extraNote, setExtraNote] = useState<string | null>(null);
//   const [supplier, setSupplier] = useState<{ name: string; id: string } | null>(
//     null
//   );
//   const [date, setDate] = useState<string>("");
//   const [error, setError] = useState<string>("");
//   const [loading, setLoading] = useState<boolean>(false);

//   const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
//   const [externals, setExternals] = useState<External[]>([]);
//   const { token } = useSelector((state: RootState) => state.user);
//   useEffect(() => {
//     (async () => {
//       if (!token || !id) return;
//       try {
//         setLoading(true);
//         const res = await fetch(`${PRODUCT_MANUFACTURE_API}/${id}`, {
//           headers: {
//             "content-type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         });
//         const json = await res.json();
//         if (json.success) {
//           setSelectedFinishedProduct(json.data.product);
//           setUnit(json.data.measurementUnit);
//           setBatch(json.data.batch_no);
//           setItemQuantity(json.data.produce_quantity);
//           setExtraNote(json.data.extra_note);
//           setSupplier(json.data.supplier);
//           setDate(json.data.produced_at);
//           // Raw materials
//           setRawMaterials(
//             json.data.manufacture_detail
//               .filter((item: any) => item.raw_material.type === "material")
//               .map((item: any) => ({
//                 raw_material_id: item.raw_material.id,
//                 raw_material_name: item.raw_material.name,
//                 material_stock_id: item.material_stock.id,
//                 material_stock_batch: item.material_stock.batch_no || "batch",
//                 consumed_quantity: item.consumed_quantity,
//                 stock_price: item.material_stock.unit_price,
//               }))
//           );

//           // Externals
//           setExternals(
//             json.data.manufacture_detail
//               .filter((item: any) => item.raw_material.type === "external")
//               .map((item: any) => ({
//                 raw_material_id: item.raw_material.id,
//                 raw_material_name: item.raw_material.name,
//                 material_stock_id: item.material_stock.id,
//                 material_stock_batch: item.material_stock.batch_no || "batch",
//                 consumed_quantity: item.consumed_quantity,
//                 stock_price: item.material_stock.unit_price,
//               }))
//           );
//         } else {
//           setError(json.message ?? "Something went wrong");
//         }
//       } catch (error) {
//         setError("Something went wrong");
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, [token, id]);

//   const disableStep1 =
//     !selectedFinishedProduct ||
//     !unit ||
//     !supplier ||
//     !itemQuantity ||
//     !batch ||
//     !date;

//   const reset = () => {
//     setStep(1);
//     setSelectedFinishedProduct(null);
//     setUnit(null);
//     setBatch("");
//     setItemQuantity("");
//     setExtraNote("");
//     setDate("");
//     setRawMaterials([]);
//     setExternals([]);
//   };
//   return;
//   return (
//     <div className="min-h-screen bg-orange-50 p-4 md:p-6">
//       <div className={`${step === 1 ? "max-w-full" : "max-w-full"} mx-auto`}>
//         {/* STEP 1 */}
//         {step === 1 && (
//           <div className="bg-white rounded-xl shadow-lg border border-orange-200 p-6 mb-6 max-h-[calc(100vh-200px)] overflow-y-auto overflow-x-hidden">
//             <div className="mb-8">
//               <h1 className="text-2xl md:text-3xl font-bold text-orange-800 mb-2">
//                 Edit Finished Product
//               </h1>
//               <p className="text-orange-600">Configure manufacturing details</p>
//             </div>

//             {productLoading || products === null ? (
//               <div className="flex items-center justify-center py-20">
//                 <div className="flex flex-col items-center">
//                   <svg
//                     className="animate-spin h-8 w-8 text-orange-500 mb-3"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     />
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
//                     />
//                   </svg>
//                   <p className="text-orange-600 font-medium">
//                     Loading products...
//                   </p>
//                 </div>
//               </div>
//             ) : (
//               <div className="flex flex-col lg:flex-row gap-8">
//                 {/* Left Side - Products Grid */}
//                 <div className="w-full lg:w-1/2 space-y-4">
//                   <div className="flex items-center justify-between">
//                     <h2 className="text-lg font-semibold text-orange-800 mb-2">
//                       Choose a Product
//                     </h2>
//                     <div className="text-sm text-orange-600">
//                       {products.length} of {total} products
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
//                     {products.map((product) => {
//                       return (
//                         <div
//                           key={product.id}
//                           onClick={() => setSelectedFinishedProduct(product)}
//                           className={`rounded-lg border cursor-pointer transition-all duration-200 p-4 ${
//                             selectedFinishedProduct?.id === product.id
//                               ? "border-orange-500 bg-orange-50 shadow-md"
//                               : "border-orange-200 bg-white hover:border-orange-400 hover:shadow-sm"
//                           }`}
//                         >
//                           <div className="mb-3">
//                             <h3 className="font-semibold text-base text-orange-900 truncate">
//                               {product.name}
//                             </h3>
//                           </div>

//                           {product.image ? (
//                             <div className="flex items-start gap-3">
//                               <div
//                                 style={{
//                                   backgroundImage: `url(${product.image})`,
//                                 }}
//                                 className="w-20 h-16 bg-cover bg-center rounded border border-orange-100 flex-shrink-0"
//                               />
//                               <div className="flex-1 min-w-0">
//                                 <div className="flex items-center justify-between mb-2">
//                                   <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full font-medium">
//                                     {product.serial_number}
//                                   </span>
//                                   <span className="text-sm font-semibold text-orange-700">
//                                     ${product.selling_price}
//                                   </span>
//                                 </div>

//                                 <div className="space-y-1">
//                                   <p className="text-xs text-orange-700">
//                                     <span className="font-medium">
//                                       Category:
//                                     </span>{" "}
//                                     {product.category.name}
//                                   </p>
//                                   <div className="flex justify-between">
//                                     <p className="text-xs text-orange-700">
//                                       <span className="font-medium">
//                                         Color:
//                                       </span>{" "}
//                                       {product.color.name}
//                                     </p>
//                                     <p className="text-xs text-orange-700">
//                                       <span className="font-medium">Unit:</span>{" "}
//                                       {product.measurementUnit.name}
//                                     </p>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           ) : (
//                             <div className="flex items-start gap-3">
//                               <div className="w-20 h-16 bg-orange-100 flex items-center justify-center rounded border border-orange-200 flex-shrink-0">
//                                 <span className="text-xs text-orange-600 text-center">
//                                   No Image
//                                 </span>
//                               </div>
//                               <div className="flex-1 min-w-0">
//                                 <div className="flex items-center justify-between mb-2">
//                                   <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full font-medium">
//                                     {product.serial_number}
//                                   </span>
//                                   <span className="text-sm font-semibold text-orange-700">
//                                     ${product.selling_price}
//                                   </span>
//                                 </div>

//                                 <div className="space-y-1">
//                                   <p className="text-xs text-orange-700">
//                                     <span className="font-medium">
//                                       Category:
//                                     </span>{" "}
//                                     {product.category.name}
//                                   </p>
//                                   <div className="flex justify-between">
//                                     <p className="text-xs text-orange-700">
//                                       <span className="font-medium">
//                                         Color:
//                                       </span>{" "}
//                                       {product.color.name}
//                                     </p>
//                                     <p className="text-xs text-orange-700">
//                                       <span className="font-medium">Unit:</span>{" "}
//                                       {product.measurementUnit.name}
//                                     </p>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           )}
//                         </div>
//                       );
//                     })}
//                   </div>

//                   <CustomPagination
//                     page={page}
//                     setPage={setPage}
//                     totalPages={Math.ceil(total / perPage)}
//                     totalData={total}
//                   />
//                 </div>

//                 {/* Right Side - Details Form */}
//                 <div
//                   className={`w-full lg:w-1/2 rounded-xl shadow-lg p-6 bg-white border-2 border-orange-200 lg:sticky lg:top-4 h-fit transition-all duration-500 ${
//                     selectedFinishedProduct
//                       ? "translate-x-0 opacity-100"
//                       : "translate-x-10 opacity-0 pointer-events-none"
//                   }`}
//                 >
//                   {selectedFinishedProduct && (
//                     <>
//                       <div className="mb-6">
//                         <h2 className="text-xl font-bold text-orange-800 mb-1">
//                           Configure Manufacturing
//                         </h2>
//                         <p className="text-sm text-orange-600">
//                           for {selectedFinishedProduct.name}
//                         </p>
//                       </div>

//                       <div className="space-y-5">
//                         {/* Measurement Unit */}
//                         <div>
//                           <label className="block text-sm font-medium text-orange-800 mb-2">
//                             Measurement Unit *
//                           </label>
//                           <CustomSelect
//                             onChange={(e) => {
//                               const getUnit = units.find(
//                                 (item) => String(item.id) === e
//                               );
//                               setUnit({
//                                 name: getUnit?.name || "",
//                                 id: String(e),
//                               });
//                             }}
//                             options={units.map((item) => ({
//                               label: item.name,
//                               value: String(item.id),
//                             }))}
//                             value={unit?.id || ""}
//                             hasMore={hasMoreUnits}
//                             loading={unitLoading}
//                             onLoadMore={loadMoreUnit}
//                           />
//                         </div>

//                         {/* Supplier */}
//                         <div>
//                           <label className="block text-sm font-medium text-orange-800 mb-2">
//                             Supplier *
//                           </label>
//                           <CustomSelect
//                             onChange={(e) => {
//                               const getSupplier = suppliers.find(
//                                 (item) => String(item.id) === e
//                               );
//                               setSupplier({
//                                 name: getSupplier?.name || "",
//                                 id: String(getSupplier?.id || ""),
//                               });
//                             }}
//                             options={suppliers.map((item) => ({
//                               label: item.name,
//                               value: String(item.id),
//                             }))}
//                             value={supplier?.id ? String(supplier.id) : ""}
//                             hasMore={hasMoreSuppliers}
//                             onLoadMore={loadMoreSupplier}
//                             loading={supplierLoading}
//                           />
//                         </div>

//                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                           {/* Quantity */}
//                           <div>
//                             <label className="block text-sm font-medium text-orange-800 mb-2">
//                               Quantity (Pcs) *
//                             </label>
//                             <input
//                               type="number"
//                               value={itemQuantity}
//                               onChange={(e) => setItemQuantity(e.target.value)}
//                               placeholder="Enter quantity"
//                               className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-500 outline-none transition-colors"
//                             />
//                           </div>

//                           {/* Batch */}
//                           <div>
//                             <label className="block text-sm font-medium text-orange-800 mb-2">
//                               Batch No *
//                             </label>
//                             <input
//                               value={batch}
//                               onChange={(e) => setBatch(e.target.value)}
//                               placeholder="Enter batch no"
//                               className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-500 outline-none transition-colors"
//                             />
//                           </div>
//                         </div>

//                         {/* Date */}
//                         <div>
//                           <label className="block text-sm font-medium text-orange-800 mb-2">
//                             Production Date *
//                           </label>
//                           <div className="relative">
//                             <input
//                               type="date"
//                               value={date}
//                               onChange={(e) => setDate(e.target.value)}
//                               className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-500 outline-none transition-colors"
//                             />
//                             <Calendar className="absolute right-3 top-3 w-5 h-5 text-orange-400 pointer-events-none" />
//                           </div>
//                         </div>

//                         {/* Extra Note */}
//                         <div>
//                           <label className="block text-sm font-medium text-orange-800 mb-2">
//                             Extra Notes
//                           </label>
//                           <textarea
//                             value={extraNote ? extraNote : ""}
//                             onChange={(e) => setExtraNote(e.target.value)}
//                             placeholder="Add extra notes if needed"
//                             rows={3}
//                             className="w-full p-3 border-2 border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-300 focus:border-orange-500 outline-none resize-none transition-colors"
//                           />
//                         </div>

//                         <div className="pt-4 border-t border-orange-200">
//                           <button
//                             disabled={disableStep1}
//                             onClick={() => setStep((prev) => prev + 1)}
//                             className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-orange-600"
//                           >
//                             Next: Update Raw Materials
//                           </button>
//                         </div>
//                       </div>
//                     </>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {step === 2 && (
//           <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
//             <RawMaterialForm
//               rawMaterials={rawMaterials}
//               setRawMaterials={setRawMaterials}
//               setStep={setStep}
//             />
//           </div>
//         )}

//         {step === 3 && (
//           <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
//             <ExternalForm
//               externals={externals}
//               setExternals={setExternals}
//               setStep={setStep}
//             />
//           </div>
//         )}

//         {step === 4 && (
//           <div>
//             <Calculation
//               externals={externals}
//               rawMaterials={rawMaterials}
//               selectedProduct={selectedFinishedProduct}
//               quantity={Number(itemQuantity)}
//               batch={batch}
//               date={date}
//               note={extraNote ? extraNote : ""}
//               unit={unit!}
//               setStep={setStep}
//               step={step}
//               supplier={supplier!}
//               reset={reset}
//               submitType="edit"
//               submitId={id}
//               produceQuantity={Number(itemQuantity)}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default EditFinishedProduct;

import React from "react";
export interface RawMaterial {
  raw_material_id: number;
  raw_material_name: string;
  material_stock_id: number;
  material_stock_batch?: string;
  consumed_quantity: number;
  stock_price: string;
  type: string;
}

export interface External {
  raw_material_id: number;
  raw_material_name: string;
  material_stock_id: number;
  material_stock_batch?: string;
  consumed_quantity: number;
  stock_price: string;
  type: string;
}
const EditFinishedProduct = ({ id }: { id: number }) => {
  return <div>EditFinishedProduct</div>;
};

export default EditFinishedProduct;
