// // "use client";
// // import React from "react";
// // import {
// //   BarChart,
// //   Bar,
// //   XAxis,
// //   YAxis,
// //   CartesianGrid,
// //   Tooltip,
// //   ResponsiveContainer,
// //   LabelList,
// //   ReferenceLine,
// // } from "recharts";

// // interface ProductDatum {
// //   name: string;
// //   value: number;
// // }

// // interface TopProductsChartProps {
// //   data: ProductDatum[]; // expects sorted or unsorted; will slice top 15 by value
// // }

// // const truncate = (s: string, max = 14) =>
// //   s.length > max ? s.slice(0, max) + "…" : s;
// // const fmt = (n: number) =>
// //   new Intl.NumberFormat(undefined, {
// //     notation: "compact",
// //     maximumFractionDigits: 1,
// //   }).format(n);

// // const CustomTooltip = ({ active, payload, label }: any) => {
// //   if (active && payload && payload.length) {
// //     const val = payload[0].value as number;
// //     return (
// //       <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-md">
// //         <div className="text-xs text-gray-500">{label}</div>
// //         <div className="text-sm font-semibold text-gray-900">{fmt(val)}</div>
// //       </div>
// //     );
// //   }
// //   return null;
// // };

// // const TopProductsChart: React.FC<TopProductsChartProps> = ({ data }) => {
// //   const top = [...data].sort((a, b) => b.value - a.value).slice(0, 15);
// //   const avg = top.length
// //     ? top.reduce((s, d) => s + d.value, 0) / top.length
// //     : 0;

// //   return (
// //     <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
// //       <h3 className="text-base font-semibold text-gray-900 mb-4">
// //         Top 15 Products
// //       </h3>
// //       <div className="h-80">
// //         <ResponsiveContainer width="100%" height="100%">
// //           <BarChart
// //             data={top}
// //             margin={{ top: 16, right: 12, left: 8, bottom: 28 }}
// //             barCategoryGap={24}
// //             barGap={8}
// //           >
// //             <defs>
// //               <linearGradient id="orangeGrad" x1="0" y1="0" x2="0" y2="1">
// //                 <stop offset="0%" stopColor="#f97316" />
// //                 <stop offset="100%" stopColor="#ea580c" />
// //               </linearGradient>
// //             </defs>
// //             <CartesianGrid stroke="#eef2f7" vertical={false} />
// //             <XAxis
// //               dataKey="name"
// //               tickFormatter={(v) => truncate(String(v))}
// //               interval={0}
// //               angle={-35}
// //               textAnchor="end"
// //               height={44}
// //               tickLine={false}
// //               axisLine={false}
// //               tick={{ fontSize: 12, fill: "#6b7280" }}
// //             />
// //             <YAxis
// //               tickFormatter={(v) => fmt(Number(v))}
// //               width={46}
// //               tickLine={false}
// //               axisLine={false}
// //               tick={{ fontSize: 12, fill: "#6b7280" }}
// //             />
// //             <Tooltip
// //               content={<CustomTooltip />}
// //               cursor={{ fill: "rgba(249,115,22,0.08)" }}
// //             />
// //             <ReferenceLine
// //               y={avg}
// //               stroke="#f59e0b"
// //               strokeDasharray="4 4"
// //               ifOverflow="extendDomain"
// //               label={{
// //                 value: "Avg",
// //                 position: "insideTopRight",
// //                 fill: "#92400e",
// //                 fontSize: 11,
// //               }}
// //             />
// //             <Bar
// //               dataKey="value"
// //               fill="url(#orangeGrad)"
// //               radius={[8, 8, 0, 0]}
// //               barSize={28}
// //             >
// //               <LabelList
// //                 dataKey="value"
// //                 position="top"
// //                 formatter={(label: React.ReactNode) =>
// //                   typeof label === "number" ? fmt(label) : String(label ?? "")
// //                 }
// //                 className="fill-gray-700"
// //                 fontSize={11}
// //               />
// //             </Bar>
// //           </BarChart>
// //         </ResponsiveContainer>
// //       </div>
// //     </div>
// //   );
// // };

// // export default TopProductsChart;

// "use client";
// import React from "react";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   LabelList,
//   ReferenceLine,
// } from "recharts";

// interface ProductDatum {
//   name: string;
//   value: number;
// }

// interface TopProductsChartProps {
//   data: ProductDatum[];
// }

// const truncate = (s: string, max = 14) =>
//   s.length > max ? s.slice(0, max) + "…" : s;

// const fmt = (n: number) =>
//   new Intl.NumberFormat(undefined, {
//     notation: "compact",
//     maximumFractionDigits: 1,
//   }).format(n);

// const CustomTooltip = ({ active, payload, label }: any) => {
//   if (active && payload && payload.length) {
//     const val = payload[0].value as number;
//     return (
//       <div className="rounded-2xl border border-orange-200 bg-white/95 backdrop-blur-sm px-4 py-3 shadow-xl">
//         <div className="text-xs font-medium text-gray-600">{label}</div>
//         <div className="text-lg font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
//           {fmt(val)}
//         </div>
//       </div>
//     );
//   }
//   return null;
// };

// const TopProductsChart: React.FC<TopProductsChartProps> = ({ data }) => {
//   const top = [...data].sort((a, b) => b.value - a.value).slice(0, 15);
//   const avg = top.length
//     ? top.reduce((s, d) => s + d.value, 0) / top.length
//     : 0;

//   return (
//     <div className="rounded-3xl border border-orange-100 bg-white/70 backdrop-blur-sm p-8 shadow-lg">
//       <div className="mb-6 flex items-center justify-between">
//         <h3 className="text-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
//           Top 15 Products Performance
//         </h3>
//         <div className="h-1 w-16 rounded-full bg-gradient-to-r from-orange-400 to-amber-400"></div>
//       </div>
//       <div className="h-96 rounded-2xl bg-gradient-to-br from-orange-50/50 to-amber-50/50 p-4">
//         <ResponsiveContainer width="100%" height="100%">
//           <BarChart
//             data={top}
//             margin={{ top: 20, right: 16, left: 12, bottom: 32 }}
//             barCategoryGap={32}
//             barGap={12}
//           >
//             <defs>
//               <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="0%" stopColor="#f97316" stopOpacity={1} />
//                 <stop offset="50%" stopColor="#ea580c" stopOpacity={0.9} />
//                 <stop offset="100%" stopColor="#c2410c" stopOpacity={0.8} />
//               </linearGradient>
//               <linearGradient id="amberGradient" x1="0" y1="0" x2="0" y2="1">
//                 <stop offset="0%" stopColor="#f59e0b" stopOpacity={1} />
//                 <stop offset="100%" stopColor="#d97706" stopOpacity={0.8} />
//               </linearGradient>
//             </defs>
//             <CartesianGrid
//               stroke="#fed7aa"
//               strokeOpacity={0.3}
//               vertical={false}
//             />
//             <XAxis
//               dataKey="name"
//               tickFormatter={(v) => truncate(String(v))}
//               interval={0}
//               angle={-35}
//               textAnchor="end"
//               height={48}
//               tickLine={false}
//               axisLine={false}
//               tick={{ fontSize: 12, fill: "#9a3412", fontWeight: 500 }}
//             />
//             <YAxis
//               tickFormatter={(v) => fmt(Number(v))}
//               width={50}
//               tickLine={false}
//               axisLine={false}
//               tick={{ fontSize: 12, fill: "#9a3412", fontWeight: 500 }}
//             />
//             <Tooltip
//               content={<CustomTooltip />}
//               cursor={{
//                 fill: "rgba(249,115,22,0.1)",
//                 stroke: "rgba(249,115,22,0.2)",
//               }}
//             />
//             <ReferenceLine
//               y={avg}
//               stroke="#f59e0b"
//               strokeDasharray="6 6"
//               strokeWidth={2}
//               ifOverflow="extendDomain"
//               label={{
//                 value: `Avg: ${fmt(avg)}`,
//                 position: "insideTopRight",
//                 fill: "#92400e",
//                 fontSize: 12,
//                 fontWeight: 600,
//               }}
//             />
//             <Bar
//               dataKey="value"
//               fill="url(#orangeGradient)"
//               radius={[12, 12, 0, 0]}
//               barSize={32}
//               className="drop-shadow-lg"
//             >
//               <LabelList
//                 dataKey="value"
//                 position="top"
//                 formatter={(label: React.ReactNode) =>
//                   typeof label === "number" ? fmt(label) : String(label ?? "")
//                 }
//                 className="fill-orange-800"
//                 fontSize={11}
//                 fontWeight={600}
//               />
//             </Bar>
//           </BarChart>
//         </ResponsiveContainer>
//       </div>
//     </div>
//   );
// };

// export default TopProductsChart;

"use client";
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  ReferenceLine,
} from "recharts";

interface ProductDatum {
  name: string;
  value: number;
}

interface TopProductsChartProps {
  data: ProductDatum[];
}

const truncate = (s: string, max = 14) =>
  s.length > max ? s.slice(0, max) + "…" : s;

const fmt = (n: number) =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const val = payload[0].value as number;
    return (
      <div className="rounded-2xl border border-orange-200 bg-white/95 backdrop-blur-sm px-4 py-3 shadow-xl">
        <div className="text-xs font-medium text-gray-600">{label}</div>
        <div className="text-lg font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
          {fmt(val)}
        </div>
      </div>
    );
  }
  return null;
};

const TopProductsChart: React.FC<TopProductsChartProps> = ({ data }) => {
  const top = [...data].sort((a, b) => b.value - a.value).slice(0, 15);
  const avg = top.length
    ? top.reduce((s, d) => s + d.value, 0) / top.length
    : 0;

  return (
    <div className="rounded-3xl border border-orange-100 bg-white/70 backdrop-blur-sm p-4 md:p-8 shadow-lg w-full">
      <div className="mb-4 md:mb-6 flex items-center justify-between flex-wrap">
        <h3 className="text-lg md:text-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
          Top 15 Products Performance
        </h3>
        <div className="h-1 w-12 md:w-16 rounded-full bg-gradient-to-r from-orange-400 to-amber-400 mt-2 md:mt-0"></div>
      </div>
      <div className="w-full" style={{ height: "400px", maxHeight: "60vh" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={top}
            margin={{ top: 20, right: 12, left: 12, bottom: 48 }}
            barCategoryGap="20%"
            barGap={4}
          >
            <defs>
              <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity={1} />
                <stop offset="50%" stopColor="#ea580c" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#c2410c" stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="#fed7aa"
              strokeOpacity={0.2}
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tickFormatter={(v) => truncate(String(v), 10)}
              interval={0}
              angle={-30}
              textAnchor="end"
              height={48}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#9a3412", fontWeight: 500 }}
            />
            <YAxis
              tickFormatter={(v) => fmt(Number(v))}
              width={40}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#9a3412", fontWeight: 500 }}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(249,115,22,0.1)" }}
            />
            <ReferenceLine
              y={avg}
              stroke="#f59e0b"
              strokeDasharray="6 6"
              strokeWidth={2}
              ifOverflow="extendDomain"
              label={{
                value: `Avg: ${fmt(avg)}`,
                position: "insideTopRight",
                fill: "#92400e",
                fontSize: 12,
                fontWeight: 600,
              }}
            />
            <Bar
              dataKey="value"
              fill="url(#orangeGradient)"
              radius={[12, 12, 0, 0]}
            >
              <LabelList
                dataKey="value"
                position="top"
                formatter={(label: React.ReactNode) =>
                  typeof label === "number" ? fmt(label) : String(label ?? "")
                }
                className="fill-orange-800"
                fontSize={10}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TopProductsChart;
