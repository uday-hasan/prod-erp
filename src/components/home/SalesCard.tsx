"use client";
import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

type Range = "today" | "last_week" | "last_month";

interface SalesCardProps {
  title: string;
  quantity: number; // number of sales
  amount: number; // total sale amount
  href: string;
  showAddButton?: boolean; // for Regular Expenses card
}

const prettyMoney = (v: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v);

const SalesCard: React.FC<SalesCardProps> = ({
  title,
  quantity,
  amount,
  href,
  showAddButton,
}) => {
  const [range, setRange] = useState<Range>("today");
  const router = useRouter();

  const rangeLabel = useMemo(() => {
    switch (range) {
      case "today":
        return "Today";
      case "last_week":
        return "Last week";
      case "last_month":
        return "Last month";
    }
  }, [range]);

  const navigate = () => router.push(href);
  const stop = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      role="link"
      tabIndex={0}
      aria-label={`${title} card - navigate to ${href}`}
      onClick={navigate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          stop(e);
          navigate();
        }
      }}
      className="group rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-200 cursor-pointer hover:shadow-md hover:border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-300"
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500">Range: {rangeLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          {showAddButton && (
            <button
              onClick={stop}
              className="inline-flex items-center rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300"
            >
              <Plus size={14} className="mr-1" /> Add
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500">Quantity</p>
          <p className="text-2xl font-semibold text-gray-900">{quantity}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Amount</p>
          <p className="text-2xl font-semibold text-gray-900">
            {prettyMoney(amount)}
          </p>
        </div>
      </div>

      {/* Range selector */}
      <div className="mt-4 inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1 text-xs">
        <button
          onClick={(e) => {
            stop(e);
            setRange("today");
          }}
          className={`px-3 py-1 rounded-md ${
            range === "today"
              ? "bg-orange-600 text-white"
              : "text-gray-700 hover:text-gray-900"
          }`}
        >
          Today
        </button>
        <button
          onClick={(e) => {
            stop(e);
            setRange("last_week");
          }}
          className={`px-3 py-1 rounded-md ${
            range === "last_week"
              ? "bg-orange-600 text-white"
              : "text-gray-700 hover:text-gray-900"
          }`}
        >
          Last week
        </button>
        <button
          onClick={(e) => {
            stop(e);
            setRange("last_month");
          }}
          className={`px-3 py-1 rounded-md ${
            range === "last_month"
              ? "bg-orange-600 text-white"
              : "text-gray-700 hover:text-gray-900"
          }`}
        >
          Last month
        </button>
      </div>
    </div>
  );
};

export default SalesCard;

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
//       className={`rounded-3xl border p-6 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
//         isLoss
//           ? "border-red-200 bg-gradient-to-br from-red-50 to-pink-50 hover:shadow-red-100/50"
//           : "border-orange-100 bg-white/70 backdrop-blur-sm hover:shadow-orange-100/50"
//       }`}
//     >
//       <div className="flex items-center justify-between mb-6">
//         <h3 className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
//           {title}
//         </h3>
//         <div className="flex items-center gap-3">
//           <button
//             className={`inline-flex items-center rounded-2xl px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:scale-105 ${
//               isLoss
//                 ? "bg-gradient-to-r from-red-500 to-pink-500 text-white hover:shadow-red-200/50"
//                 : "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:shadow-orange-200/50"
//             }`}
//           >
//             <Plus size={16} className="mr-1" /> Add
//           </button>
//           <Link
//             href={href}
//             className={`inline-flex items-center text-sm font-medium transition-colors duration-300 ${
//               isLoss
//                 ? "text-red-600 hover:text-red-700"
//                 : "text-orange-600 hover:text-orange-700"
//             }`}
//           >
//             View <ChevronRight size={16} className="ml-1" />
//           </Link>
//         </div>
//       </div>
//       <div className={`text-center p-6 rounded-2xl border ${
//         isLoss
//           ? "bg-gradient-to-br from-red-100 to-pink-100 border-red-200"
//           : "bg-gradient-to-br from-orange-50 to-amber-50 border-orange-100"
//       }`}>
//         <p className="text-sm font-medium text-gray-600 mb-2">Amount</p>
//         <p className={`text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
//           isLoss
//             ? "from-red-600 to-pink-600"
//             : "from-orange-600 to-amber-600"
//         }`}>
//           {prettyMoney(amount)}
//         </p>
//       </div>
//     </div>
//   );
// };

// export default InvestmentCard;
