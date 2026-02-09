// "use client";
// import React from "react";
// import {
//     BarChart,
//     Bar,
//     XAxis,
//     YAxis,
//     CartesianGrid,
//     Tooltip,
//     ResponsiveContainer,
//     Cell,
// } from "recharts";
// import { formatCurrency } from "@/lib/fotmatCurrency";
// import { TrendingUp, Package, ShoppingCart, DollarSign } from "lucide-react";

// interface TopProfitableProduct {
//     product_id: number;
//     product_name: string;
//     sku: string;
//     total_quantity: number;
//     total_sub_total: number;
//     total_purchase_amount: number;
//     total_grand_total: number;
//     total_vat: number;
//     total_discount: number;
//     profit: number;
// }

// interface TopProfitableProductsChartProps {
//     products: TopProfitableProduct[];
// }

// const truncate = (s: string, max = 12) =>
//     s.length > max ? s.slice(0, max) + "…" : s;

// const fmt = (n: number) =>
//     new Intl.NumberFormat(undefined, {
//         notation: "compact",
//         maximumFractionDigits: 1,
//     }).format(n);

// // Color palette for bars
// const COLORS = [
//     "#f97316", // orange-500
//     "#fb923c", // orange-400
//     "#ea580c", // orange-600
//     "#fdba74", // orange-300
//     "#c2410c", // orange-700
//     "#fed7aa", // orange-200
//     "#9a3412", // orange-800
//     "#f97316", // orange-500 (repeat)
//     "#fb923c", // orange-400
//     "#ea580c", // orange-600
// ];

// const CustomTooltip = ({ active, payload }: any) => {
//     if (active && payload && payload.length) {
//         const data = payload[0].payload as TopProfitableProduct;
//         return (
//             <div className="rounded-xl border-2 border-orange-300 bg-white shadow-2xl overflow-hidden min-w-[280px]">
//                 {/* Header */}
//                 <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3">
//                     <div className="text-white font-bold text-sm mb-1">{data.product_name}</div>
//                     <div className="text-orange-100 text-xs font-medium">{data.sku}</div>
//                 </div>

//                 {/* Content */}
//                 <div className="p-4 space-y-2.5">
//                     <div className="flex items-center justify-between gap-6 pb-2 border-b border-orange-100">
//                         <div className="flex items-center gap-2">
//                             <Package className="w-4 h-4 text-orange-600" />
//                             <span className="text-xs text-gray-600 font-medium">Quantity</span>
//                         </div>
//                         <span className="text-sm font-bold text-gray-900">{data.total_quantity}</span>
//                     </div>

//                     <div className="flex items-center justify-between gap-6 pb-2 border-b border-orange-100">
//                         <div className="flex items-center gap-2">
//                             <ShoppingCart className="w-4 h-4 text-blue-600" />
//                             <span className="text-xs text-gray-600 font-medium">Sub Total</span>
//                         </div>
//                         <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_sub_total)}</span>
//                     </div>

//                     <div className="flex items-center justify-between gap-6 pb-2 border-b border-orange-100">
//                         <div className="flex items-center gap-2">
//                             <DollarSign className="w-4 h-4 text-purple-600" />
//                             <span className="text-xs text-gray-600 font-medium">Purchase</span>
//                         </div>
//                         <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_purchase_amount)}</span>
//                     </div>

//                     <div className="flex items-center justify-between gap-6 pb-2 border-b border-orange-100">
//                         <span className="text-xs text-gray-600 font-medium">Grand Total</span>
//                         <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_grand_total)}</span>
//                     </div>

//                     <div className="flex items-center justify-between gap-6 pb-2 border-b border-orange-100">
//                         <span className="text-xs text-gray-600 font-medium">VAT</span>
//                         <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_vat)}</span>
//                     </div>

//                     <div className="flex items-center justify-between gap-6 pb-2 border-b border-orange-100">
//                         <span className="text-xs text-gray-600 font-medium">Discount</span>
//                         <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_discount)}</span>
//                     </div>

//                     {/* Profit Highlight */}
//                     <div className="flex items-center justify-between gap-6 pt-2 bg-gradient-to-r from-orange-50 to-amber-50 -mx-4 px-4 py-3 -mb-4">
//                         <div className="flex items-center gap-2">
//                             <TrendingUp className="w-5 h-5 text-orange-600" />
//                             <span className="text-sm text-orange-900 font-bold">Profit</span>
//                         </div>
//                         <span className="text-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
//                             {formatCurrency(data.profit)}
//                         </span>
//                     </div>
//                 </div>
//             </div>
//         );
//     }
//     return null;
// };

// const TopProfitableProductsChart: React.FC<TopProfitableProductsChartProps> = ({ products }) => {
//     if (!products || products.length === 0) {
//         return (
//             <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-white to-orange-50/30 p-6 shadow-lg">
//                 <div className="flex items-center gap-3 mb-4">
//                     <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500">
//                         <TrendingUp className="w-5 h-5 text-white" />
//                     </div>
//                     <h3 className="text-xl font-bold text-gray-900">
//                         Top Profitable Products
//                     </h3>
//                 </div>
//                 <p className="text-gray-500 text-sm text-center py-8">No product data available for this period.</p>
//             </div>
//         );
//     }

//     // Limit to top 10 products
//     const top10Products = products.slice(0, 10);

//     const chartData = top10Products.map(product => ({
//         ...product,
//         name: product.product_name,
//         value: product.profit,
//     }));

//     const maxProfit = Math.max(...chartData.map(d => d.profit));
//     const minProfit = Math.min(...chartData.map(d => d.profit));
//     const avg = chartData.reduce((s, d) => s + d.profit, 0) / chartData.length;

//     return (
//         <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-white to-orange-50/30 p-6 shadow-lg">
//             {/* Header */}
//             <div className="flex items-center justify-between mb-6">
//                 <div className="flex items-center gap-3">
//                     <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 shadow-md">
//                         <TrendingUp className="w-5 h-5 text-white" />
//                     </div>
//                     <div>
//                         <h3 className="text-xl font-bold text-gray-900">
//                             Top Profitable Products
//                         </h3>
//                         <p className="text-xs text-gray-600 mt-0.5">
//                             Showing top {chartData.length} product{chartData.length > 1 ? 's' : ''} by profit
//                         </p>
//                     </div>
//                 </div>

//                 {/* Stats */}
//                 <div className="hidden md:flex items-center gap-4">
//                     <div className="text-right">
//                         <div className="text-xs text-gray-500 font-medium">Avg Profit</div>
//                         <div className="text-sm font-bold text-orange-600">{formatCurrency(avg)}</div>
//                     </div>
//                     <div className="text-right">
//                         <div className="text-xs text-gray-500 font-medium">Highest</div>
//                         <div className="text-sm font-bold text-green-600">{formatCurrency(maxProfit)}</div>
//                     </div>
//                 </div>
//             </div>

//             {/* Chart */}
//             <div className="bg-white rounded-xl p-4 shadow-inner border border-orange-100">
//                 <div className="w-full h-[450px]">
//                     <ResponsiveContainer width="100%" height="100%">
//                         <BarChart
//                             data={chartData}
//                             margin={{ top: 30, right: 20, left: 20, bottom: 80 }}
//                         >
//                             <defs>
//                                 {COLORS.map((color, idx) => (
//                                     <linearGradient key={idx} id={`gradient-${idx}`} x1="0" y1="0" x2="0" y2="1">
//                                         <stop offset="0%" stopColor={color} stopOpacity={0.9} />
//                                         <stop offset="100%" stopColor={color} stopOpacity={0.6} />
//                                     </linearGradient>
//                                 ))}
//                             </defs>

//                             <CartesianGrid
//                                 stroke="#f97316"
//                                 strokeOpacity={0.1}
//                                 strokeDasharray="3 3"
//                                 vertical={false}
//                             />

//                             <XAxis
//                                 dataKey="name"
//                                 tickFormatter={(v) => truncate(String(v), 12)}
//                                 interval={0}
//                                 angle={-45}
//                                 textAnchor="end"
//                                 height={80}
//                                 tickLine={false}
//                                 axisLine={{ stroke: '#fed7aa', strokeWidth: 2 }}
//                                 tick={{ fontSize: 12, fill: "#9a3412", fontWeight: 600 }}
//                             />

//                             <YAxis
//                                 tickFormatter={(v) => fmt(Number(v))}
//                                 width={60}
//                                 tickLine={false}
//                                 axisLine={{ stroke: '#fed7aa', strokeWidth: 2 }}
//                                 tick={{ fontSize: 12, fill: "#9a3412", fontWeight: 600 }}
//                                 label={{
//                                     value: 'Profit',
//                                     angle: -90,
//                                     position: 'insideLeft',
//                                     style: { fontSize: 14, fontWeight: 'bold', fill: '#9a3412' }
//                                 }}
//                             />

//                             <Tooltip
//                                 content={<CustomTooltip />}
//                                 cursor={{ fill: "rgba(249,115,22,0.08)" }}
//                             />

//                             <Bar
//                                 dataKey="profit"
//                                 radius={[8, 8, 0, 0]}
//                                 barSize={60}
//                                 maxBarSize={60}
//                             >
//                                 {chartData.map((entry, index) => (
//                                     <Cell
//                                         key={`cell-${index}`}
//                                         fill={`url(#gradient-${index % COLORS.length})`}
//                                         stroke={COLORS[index % COLORS.length]}
//                                         strokeWidth={2}
//                                     />
//                                 ))}
//                             </Bar>
//                         </BarChart>
//                     </ResponsiveContainer>
//                 </div>
//             </div>

//             {/* Legend */}
//             <div className="mt-4 flex items-center justify-center gap-6 text-xs text-gray-600">
//                 <div className="flex items-center gap-2">
//                     <div className="w-3 h-3 rounded-full bg-gradient-to-r from-orange-500 to-orange-600"></div>
//                     <span>Product Profit</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                     <div className="w-8 h-0.5 bg-orange-500 opacity-50"></div>
//                     <span>Hover for details</span>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default TopProfitableProductsChart;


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
    Cell,
} from "recharts";
import { TrendingUp, Package, ShoppingCart, DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/fotmatCurrency";

interface TopProfitableProduct {
    product_id: number;
    product_name: string;
    sku: string;
    total_quantity: number;
    total_sub_total: number;
    total_purchase_amount: number;
    total_grand_total: number;
    total_vat: number;
    total_discount: number;
    profit: number;
}

interface TopProfitableProductsChartProps {
    products: TopProfitableProduct[];
}



const truncate = (s: string, max = 15) =>
    s.length > max ? s.slice(0, max) + "..." : s;

const fmt = (n: number) =>
    new Intl.NumberFormat(undefined, {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(n);

// Modern gradient colors
const COLORS = [
    "#6366f1", // indigo
    "#8b5cf6", // violet
    "#ec4899", // pink
    "#f59e0b", // amber
    "#10b981", // emerald
    "#3b82f6", // blue
    "#ef4444", // red
    "#14b8a6", // teal
    "#f97316", // orange
    "#a855f7", // purple
];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload as TopProfitableProduct;
        return (
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden min-w-[260px]">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5">
                    <div className="text-white font-semibold text-sm">{data.product_name}</div>
                    <div className="text-indigo-100 text-xs mt-0.5">{data.sku}</div>
                </div>

                {/* Content */}
                <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <Package className="w-3.5 h-3.5 text-gray-500" />
                            <span className="text-xs text-gray-600">Quantity</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{data.total_quantity}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <ShoppingCart className="w-3.5 h-3.5 text-gray-500" />
                            <span className="text-xs text-gray-600">Sub Total</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_sub_total)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <ShoppingCart className="w-3.5 h-3.5 text-gray-500" />
                            <span className="text-xs text-gray-600">Grand Total</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_grand_total)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <DollarSign className="w-3.5 h-3.5 text-gray-500" />
                            <span className="text-xs text-gray-600">Purchase</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_purchase_amount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <DollarSign className="w-3.5 h-3.5 text-gray-500" />
                            <span className="text-xs text-gray-600">Vat/Tax</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.total_vat)}</span>
                    </div>

                    <div className="h-px bg-gray-200 my-2"></div>

                    {/* Profit Highlight */}
                    <div className="flex items-center justify-between bg-indigo-50 rounded px-2 py-1.5 -mx-1">
                        <div className="flex items-center gap-1.5">
                            <TrendingUp className="w-4 h-4 text-indigo-600" />
                            <span className="text-xs text-indigo-900 font-semibold">Profit</span>
                        </div>
                        <span className="text-base font-bold text-indigo-700">
                            {formatCurrency(data.profit)}
                        </span>
                    </div>
                </div>
            </div>
        );
    }
    return null;
};

const TopProfitableProductsChart: React.FC<TopProfitableProductsChartProps> = ({ products }) => {
    if (!products || products.length === 0) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-indigo-100">
                        <TrendingUp className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        Top Sales Products
                    </h3>
                </div>
                <p className="text-gray-500 text-sm text-center py-8">No product data available for this period.</p>
            </div>
        );
    }

    // Limit to top 10 products
    const top10Products = products.slice(0, 10);

    const chartData = top10Products.map(product => ({
        ...product,
        name: product.product_name,
        value: product.total_quantity,
    }));

    const maxQuantity = Math.max(...chartData.map(d => d.total_quantity));
    const totalQuantity = chartData.reduce((s, d) => s + d.total_quantity, 0);
    const avgQuantity = totalQuantity / chartData.length;

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            {/* Header */}
            <div className="border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
                            <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Top Sales Products
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Top {chartData.length} products ranked by quantity sold
                            </p>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    {/* <div className="hidden lg:flex items-center gap-4">
                        <div className="bg-gray-50 rounded-lg px-4 py-2 border border-gray-200">
                            <div className="text-xs text-gray-500 font-medium">Total Quantity</div>
                            <div className="text-base font-bold text-gray-900 mt-0.5">{totalQuantity}</div>
                        </div>
                        <div className="bg-indigo-50 rounded-lg px-4 py-2 border border-indigo-200">
                            <div className="text-xs text-indigo-600 font-medium">Avg Quantity</div>
                            <div className="text-base font-bold text-indigo-700 mt-0.5">{Math.round(avgQuantity)}</div>
                        </div>
                    </div> */}
                </div>
            </div>

            {/* Chart */}
            <div className="p-6">
                <div className="w-full h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{ top: 20, right: 30, left: 0, bottom: 80 }}
                        >
                            <defs>
                                {COLORS.map((color, idx) => (
                                    <linearGradient key={idx} id={`colorGradient${idx}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={color} stopOpacity={0.95} />
                                        <stop offset="100%" stopColor={color} stopOpacity={0.7} />
                                    </linearGradient>
                                ))}
                            </defs>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#e5e7eb"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="name"
                                tickFormatter={(v) => truncate(String(v), 15)}
                                interval={0}
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                tick={{ fontSize: 11, fill: "#6b7280", fontWeight: 500 }}
                                axisLine={{ stroke: '#d1d5db' }}
                                tickLine={false}
                            />

                            <YAxis
                                tickFormatter={(v) => Number(v).toLocaleString()}
                                width={70}
                                tick={{ fontSize: 11, fill: "#6b7280", fontWeight: 500 }}
                                axisLine={{ stroke: '#d1d5db' }}
                                tickLine={false}
                                label={{
                                    value: 'Quantity',
                                    angle: -90,
                                    position: 'insideLeft',
                                    style: { fontSize: 12, fontWeight: 600, fill: '#4b5563' }
                                }}
                            />

                            <Tooltip
                                content={<CustomTooltip />}
                                cursor={{ fill: "rgba(199, 210, 254, 0.3)", radius: 4 }}
                            />

                            <Bar
                                dataKey="total_quantity"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={50}
                            >
                                {chartData.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={`url(#colorGradient${index % COLORS.length})`}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Footer Legend */}
            <div className="border-t border-gray-200 px-6 py-3 bg-gray-50">
                <div className="flex items-center justify-center gap-6 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-gradient-to-br from-indigo-500 to-violet-600"></div>
                        <span>Quantity Sold</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Hover bars for details</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopProfitableProductsChart;

