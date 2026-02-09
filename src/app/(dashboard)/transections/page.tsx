"use client";
import React, { useState } from "react";
import { useTransactions } from "@/hooks/transections/useTransections";
import {
  AlertCircle,
  Search,
  DollarSign,
  User,
  Calendar,
  CreditCard,
} from "lucide-react";
import CustomPagination from "@/components/shared/custom/CustomPagination";

const TransactionsPage = () => {
  const {
    data,
    filters,
    setFilters,
    loading: isLoading,
    page,
    setPage,
    perPage,
    total,
  } = useTransactions({
    hasPermission: true,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTypeColor = (type: string) => {
    return type === "payIn"
      ? "bg-orange-100 text-orange-800"
      : "bg-red-100 text-red-800";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  return <div>Not accesible</div>;

  // return (
  //   <div className="min-h-screen bg-gray-50">
  //     <div className="max-w">
  //       {/* Header */}
  //       <div className="mb-8">
  //         <h1 className="text-3xl font-bold text-gray-800 mb-1">
  //           Transactions
  //         </h1>
  //         <p className="text-gray-600">
  //           Manage and view all transaction records
  //         </p>
  //       </div>

  //       {/* Filter Box */}
  //       <div className="bg-white rounded-lg p-6 mb-6 border border-gray-200 shadow-sm">
  //         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  //           {/* Search */}
  //           <div className="relative">
  //             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
  //             <input
  //               type="text"
  //               placeholder="Search by Transaction ID..."
  //               value={filters.transactionId}
  //               onChange={(e) =>
  //                 setFilters({ ...filters, transactionId: e.target.value })
  //               }
  //               className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
  //             />
  //           </div>

  //           {/* Type Select */}
  //           <select
  //             value={filters.type}
  //             onChange={(e) => setFilters({ ...filters, type: e.target.value })}
  //             className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-orange-500"
  //           >
  //             <option value="">All Types</option>
  //             <option value="payIn">Pay In</option>
  //             <option value="payOut">Pay Out</option>
  //           </select>

  //           {/* Status Select */}
  //           <select
  //             value={filters.status}
  //             onChange={(e) =>
  //               setFilters({ ...filters, status: e.target.value })
  //             }
  //             className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-orange-500"
  //           >
  //             <option value="">All Status</option>
  //             <option value="paid">Paid</option>
  //             <option value="pending">Pending</option>
  //             <option value="failed">Failed</option>
  //           </select>
  //         </div>
  //       </div>

  //       {/* Loading */}
  //       {isLoading ? (
  //         <div className="bg-white rounded-lg p-12 border border-gray-200 shadow-sm">
  //           <div className="flex flex-col items-center">
  //             <div className="animate-spin rounded-full h-14 w-14 border-4 border-gray-200 border-t-orange-500"></div>
  //             <p className="text-gray-600 mt-4 font-medium">
  //               Loading transactions...
  //             </p>
  //           </div>
  //         </div>
  //       ) : data && data.length > 0 ? (
  //         <>
  //           <div className="space-y-4">
  //             {data.map((transaction) => (
  //               <div
  //                 key={transaction.id}
  //                 className="bg-white rounded-lg p-6 border border-gray-200 hover:border-orange-400 shadow-sm transition"
  //               >
  //                 <div className="flex flex-col lg:flex-row justify-between gap-4">
  //                   {/* Left */}
  //                   <div className="flex-1">
  //                     <div className="flex items-center gap-3 mb-3">
  //                       <CreditCard className="w-5 h-5 text-orange-500" />
  //                       <h3 className="text-lg font-semibold text-gray-800">
  //                         {transaction.transactionId}
  //                       </h3>

  //                       <span
  //                         className={`px-3 py-1 rounded-full text-sm font-medium ${
  //                           transaction.type === "payIn"
  //                             ? "bg-green-100 text-green-700"
  //                             : "bg-red-100 text-red-700"
  //                         }`}
  //                       >
  //                         {transaction.type === "payIn" ? "Pay In" : "Pay Out"}
  //                       </span>

  //                       <span
  //                         className={`px-3 py-1 rounded-full text-sm font-medium ${
  //                           transaction.status === "paid"
  //                             ? "bg-green-100 text-green-700"
  //                             : transaction.status === "pending"
  //                             ? "bg-yellow-100 text-yellow-700"
  //                             : "bg-red-100 text-red-700"
  //                         }`}
  //                       >
  //                         {transaction.status}
  //                       </span>
  //                     </div>

  //                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
  //                       <div className="flex items-center gap-2">
  //                         <User className="w-4 h-4 text-gray-500" />
  //                         <span>
  //                           <span className="font-medium">
  //                             {transaction.customer.name}
  //                           </span>{" "}
  //                           • {transaction.customer.phone}
  //                         </span>
  //                       </div>
  //                       <div className="flex items-center gap-2">
  //                         <Calendar className="w-4 h-4 text-gray-500" />
  //                         <span>{formatDate(transaction.created_at)}</span>
  //                       </div>
  //                     </div>

  //                     {transaction.order && (
  //                       <p className="mt-2 text-sm text-gray-600">
  //                         Order:{" "}
  //                         <span className="font-medium">
  //                           {transaction.order.order_number}
  //                         </span>
  //                       </p>
  //                     )}

  //                     <p className="mt-3 text-sm text-gray-700 bg-gray-50 p-3 rounded border border-gray-200">
  //                       {transaction.remarks}
  //                     </p>
  //                   </div>

  //                   {/* Right Amount Box */}
  //                   <div className="flex items-center justify-center lg:justify-end">
  //                     <div className="bg-orange-500 text-white px-6 py-4 rounded-lg shadow-md min-w-[140px]">
  //                       <DollarSign className="w-5 h-5 mx-auto opacity-90 mb-1" />
  //                       <div className="text-2xl font-bold">
  //                         {formatCurrency(transaction.amount)}
  //                       </div>
  //                     </div>
  //                   </div>
  //                 </div>
  //               </div>
  //             ))}
  //           </div>

  //           <CustomPagination
  //             page={page}
  //             setPage={setPage}
  //             totalPages={Math.ceil(total / perPage)}
  //             totalData={total}
  //           />
  //         </>
  //       ) : (
  //         <div className="bg-white rounded-lg p-12 border border-gray-200 shadow-sm">
  //           <div className="flex flex-col items-center text-center">
  //             <div className="bg-gray-100 rounded-full p-6 mb-4">
  //               <CreditCard className="w-16 h-16 text-gray-500" />
  //             </div>
  //             <h3 className="text-2xl font-semibold text-gray-800 mb-2">
  //               No Transactions Found
  //             </h3>
  //             <p className="text-gray-600 max-w-md">
  //               There are no transactions to display right now.
  //             </p>
  //           </div>
  //         </div>
  //       )}
  //     </div>
  //   </div>
  // );
};

export default TransactionsPage;
