// "use client";
// import React from "react";
// import Link from "next/link";
// import { ChevronRight, Plus } from "lucide-react";

// interface InvestmentCardProps {
//   title: string;
//   amount: number;
//   href: string;
//   isLoss?: boolean;
// }

// const prettyMoney = (v: number) =>
//   new Intl.NumberFormat(undefined, {
//     style: "currency",
//     currency: "USD",
//     maximumFractionDigits: 0,
//   }).format(v);

// const InvestmentCard: React.FC<InvestmentCardProps> = ({
//   title,
//   amount,
//   href,
//   isLoss,
// }) => {
//   return (
//     <div
//       className={`rounded-xl border ${
//         isLoss ? "border-red-200 bg-red-50" : "border-gray-100 bg-white"
//       } p-4 shadow-sm`}
//     >
//       <div className="flex items-center justify-between mb-3">
//         <h3 className="text-base font-semibold text-gray-900">{title}</h3>
//         <div className="flex items-center gap-2">
//           <button
//             className={`inline-flex items-center rounded-md px-2.5 py-1.5 text-xs font-medium ${
//               isLoss
//                 ? "bg-red-600 text-white"
//                 : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
//             }`}
//           >
//             <Plus size={14} className="mr-1" /> Add
//           </button>
//           <Link
//             href={href}
//             className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700"
//           >
//             View <ChevronRight size={16} className="ml-1" />
//           </Link>
//         </div>
//       </div>
//       <div>
//         <p className="text-sm text-gray-500">Amount</p>
//         <p className="text-2xl font-semibold text-gray-900">
//           {prettyMoney(amount)}
//         </p>
//       </div>
//     </div>
//   );
// };

// export default InvestmentCard;

"use client";
import React from "react";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";

interface InvestmentCardProps {
  title: string;
  amount: number;
  href: string;
  isLoss?: boolean;
}

const prettyMoney = (v: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v);

const InvestmentCard: React.FC<InvestmentCardProps> = ({
  title,
  amount,
  href,
  isLoss,
}) => {
  return (
    <div
      className={`rounded-3xl border p-6 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
        isLoss
          ? "border-red-200 bg-gradient-to-br from-red-50 to-pink-50 hover:shadow-red-100/50"
          : "border-orange-100 bg-white/70 backdrop-blur-sm hover:shadow-orange-100/50"
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
          {title}
        </h3>
        <div className="flex items-center gap-3">
          <button
            className={`inline-flex items-center rounded-2xl px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:scale-105 ${
              isLoss
                ? "bg-gradient-to-r from-red-500 to-pink-500 text-white hover:shadow-red-200/50"
                : "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:shadow-orange-200/50"
            }`}
          >
            <Plus size={16} className="mr-1" /> Add
          </button>
          <Link
            href={href}
            className={`inline-flex items-center text-sm font-medium transition-colors duration-300 ${
              isLoss
                ? "text-red-600 hover:text-red-700"
                : "text-orange-600 hover:text-orange-700"
            }`}
          >
            View <ChevronRight size={16} className="ml-1" />
          </Link>
        </div>
      </div>
      <div
        className={`text-center p-6 rounded-2xl border ${
          isLoss
            ? "bg-gradient-to-br from-red-100 to-pink-100 border-red-200"
            : "bg-gradient-to-br from-orange-50 to-amber-50 border-orange-100"
        }`}
      >
        <p className="text-sm font-medium text-gray-600 mb-2">Amount</p>
        <p
          className={`text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
            isLoss ? "from-red-600 to-pink-600" : "from-orange-600 to-amber-600"
          }`}
        >
          {prettyMoney(amount)}
        </p>
      </div>
    </div>
  );
};

export default InvestmentCard;
