// "use client";
// import React from "react";
// import Link from "next/link";
// import { ChevronRight } from "lucide-react";

// interface StatCardProps {
//   icon: React.ReactNode;
//   title: string;
//   quantity: number | string;
//   href: string;
// }

// const StatCard: React.FC<StatCardProps> = ({ icon, title, quantity, href }) => {
//   return (
//     <Link
//       href={href}
//       className="group block rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md hover:border-orange-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/30"
//     >
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-3">
//           <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
//             {icon}
//           </div>
//           <div>
//             <p className="text-sm text-gray-500">{title}</p>
//             <p className="text-2xl font-semibold text-gray-900">{quantity}</p>
//           </div>
//         </div>
//         <div className="inline-flex items-center text-sm text-orange-600">
//           View{" "}
//           <ChevronRight
//             size={16}
//             className="ml-1 transition-transform group-hover:translate-x-0.5"
//           />
//         </div>
//       </div>
//     </Link>
//   );
// };

// export default StatCard;

"use client";
import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  quantity: number;
  href: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, quantity, href }) => {
  return (
    <Link
      href={href}
      className="group block rounded-lg border border-orange-100 bg-white/70 backdrop-blur-sm p-6  transition-all duration-300 hover:shadow-xl hover:shadow-orange-100/50 hover:border-orange-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/50"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            {icon}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p
              className={`text-3xl font-bold ${quantity < 0
                ? "text-red-500"
                : "bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent"
                }`}
            >
              {(title.toLowerCase().includes("profit") || title.toLowerCase().includes("investment") || title.toLowerCase().includes("expense") || title.toLowerCase().includes("amount") || (title.toLowerCase().includes("due") && !title.toLowerCase().includes("count"))) ? formatCurrency(Math.abs(quantity).toString()) : Math.abs(quantity).toString()}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default StatCard;
