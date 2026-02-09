// "use client"
// import React, { useState, useEffect } from 'react';
// import { TrendingUp, Target, Calendar, Award } from 'lucide-react';
// import { SALES_TARGET_API } from '@/api/api';
// import { useSelector } from 'react-redux';
// import { RootState } from '@/redux/rootReducer';
// import { formatCurrency } from '@/lib/fotmatCurrency';

// interface SalesTarget {
//     id: number;
//     sales_person_id: number;
//     sales_person_name: string;
//     sales_person_username: string;
//     sales_person_email: string;
//     sales_person_phone: string;
//     target_date: string;
//     target_order: number;
//     target_amount: string;
//     target_quantity: number;
//     total_achieved: string;
//     total_achieved_percent: string;
//     target_type: string;
//     status: string;
//     target_source: string;
//     target_success_commission: string;
//     remarks: string;
//     created_at: string;
//     updated_at: string;
// }

// interface ApiResponse {
//     success: boolean;
//     data: SalesTarget[];
//     meta: {
//         current_page: number;
//         per_page: number;
//         total: number;
//         last_page: number;
//     };
//     links: {
//         first: string;
//         last: string;
//         prev: string | null;
//         next: string | null;
//     };
// }

// export default function SalesTargetTracker() {
//     const [targets, setTargets] = useState<SalesTarget[]>([]);
//     const [loading, setLoading] = useState<boolean>(true);
//     const [error, setError] = useState<string | null>(null);
//     const { token } = useSelector((state: RootState) => state.user)
//     useEffect(() => {
//         const fetchTargets = async () => {
//             try {
//                 const response = await fetch(SALES_TARGET_API, {
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                         "content-type": "application/json",
//                         Accept: "application/json",
//                     }
//                 });

//                 if (!response.ok) {
//                     throw new Error('Failed to fetch targets');
//                 }

//                 const data: ApiResponse = await response.json();

//                 if (data.success) {
//                     setTargets(data.data);
//                 }
//             } catch (err) {
//                 const errorMessage = err instanceof Error ? err.message : 'An error occurred';
//                 setError(errorMessage);
//                 console.error('Error fetching targets:', err);
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchTargets();
//     }, []);

//     if (loading) {
//         return (
//             <div className="min-h-screen bg-orange-50 flex items-center justify-center">
//                 <div className="text-orange-600">Loading...</div>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
//                 <div className="bg-white rounded-lg shadow-sm p-6 text-center max-w-md">
//                     <div className="text-red-500 mb-2">Error loading targets</div>
//                     <div className="text-sm text-gray-600">{error}</div>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen bg-orange-50 p-3 sm:p-6">
//             <div className="max-w-lg mx-auto space-y-4">
//                 {/* Header */}
//                 <div className="flex items-center justify-between mb-2">
//                     <h1 className="text-xl font-bold text-gray-900">Sales Targets</h1>
//                     <div className="text-sm text-gray-500">Nov 26, 2025</div>
//                 </div>

//                 {targets.length === 0 ? (
//                     <div className="bg-white rounded-lg shadow-sm p-12 text-center">
//                         <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
//                         <div className="text-lg font-semibold text-gray-900 mb-2">No Targets Yet</div>
//                         <div className="text-sm text-gray-500">Your sales targets will appear here</div>
//                     </div>
//                 ) : (
//                     targets.map((target) => {
//                         const progress = parseFloat(target.total_achieved_percent);
//                         const achieved = parseFloat(target.total_achieved);

//                         return (
//                             <div key={target.id}>
//                                 {/* Main Stats Card */}
//                                 <div className="bg-white rounded-lg shadow-sm p-4 mb-3">
//                                     {/* Progress Header */}
//                                     <div className="flex items-center justify-between mb-4">
//                                         <div className="flex items-center gap-2">
//                                             <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
//                                                 <Target className="w-4 h-4 text-orange-600" />
//                                             </div>
//                                             <span className="font-semibold text-gray-900">Target Progress</span>
//                                         </div>
//                                         <span className="text-2xl font-bold text-orange-600">{progress.toFixed(0)}%</span>
//                                     </div>

//                                     {/* Progress Bar */}
//                                     <div className="mb-4">
//                                         <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
//                                             <div
//                                                 className="h-full bg-orange-500 transition-all duration-500 rounded-full"
//                                                 style={{ width: `${Math.min(progress, 100)}%` }}
//                                             />
//                                         </div>
//                                         <div className="flex justify-between mt-2 text-sm">
//                                             <span className="text-gray-600">{achieved.toFixed(0)} / {target.target_order} orders</span>
//                                             <span className="text-gray-500">{(target.target_order - achieved).toFixed(0)} remaining</span>
//                                         </div>
//                                     </div>

//                                     {/* Key Metrics */}
//                                     <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100">
//                                         <div className="text-center">
//                                             <div className="text-xs text-gray-500 mb-1">Orders</div>
//                                             <div className="text-lg font-bold text-gray-900">{target.target_order}</div>
//                                         </div>
//                                         <div className="text-center border-l border-r border-gray-100">
//                                             <div className="text-xs text-gray-500 mb-1">Amount</div>
//                                             <div className="text-lg font-bold text-gray-900">{formatCurrency(target.target_amount)}</div>
//                                         </div>
//                                         <div className="text-center">
//                                             <div className="text-xs text-gray-500 mb-1">Quantity</div>
//                                             <div className="text-lg font-bold text-gray-900">{target.target_quantity}</div>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Additional Info Cards */}
//                                 <div className="grid grid-cols-2 gap-3">
//                                     {/* Due Date */}
//                                     <div className="bg-white rounded-lg shadow-sm p-3">
//                                         <div className="flex items-center gap-2 mb-2">
//                                             <Calendar className="w-4 h-4 text-orange-600" />
//                                             <span className="text-xs text-gray-500">Due Date</span>
//                                         </div>
//                                         <div className="font-semibold text-gray-900">
//                                             {new Date(target.target_date).toLocaleDateString('en-US', {
//                                                 month: 'short',
//                                                 day: 'numeric',
//                                                 year: 'numeric'
//                                             })}
//                                         </div>
//                                     </div>

//                                     {/* Commission */}
//                                     <div className="bg-orange-500 rounded-lg shadow-sm p-3">
//                                         <div className="flex items-center gap-2 mb-2">
//                                             <Award className="w-4 h-4 text-white" />
//                                             <span className="text-xs text-orange-100">Commission</span>
//                                         </div>
//                                         <div className="font-semibold text-white">${parseFloat(target.target_success_commission).toFixed(0)}</div>
//                                     </div>
//                                 </div>

//                                 {/* Status Message */}
//                                 {progress < 100 && (
//                                     <div className="mt-3 bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
//                                         <p className="text-sm text-orange-800">
//                                             {progress >= 75 ? "Almost there! Push a bit more 💪" : progress >= 50 ? "Great progress! Keep going 🚀" : "You've got this! Start strong 💡"}
//                                         </p>
//                                     </div>
//                                 )}

//                                 {progress >= 100 && (
//                                     <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 text-center">
//                                         <p className="text-sm font-semibold text-green-800">🎉 Target Achieved! Well done!</p>
//                                     </div>
//                                 )}
//                             </div>
//                         );
//                     })
//                 )}
//             </div>
//         </div>
//     );
// }


// "use client";
// interface SalesTarget {
//     id: number;
//     sales_person_id: number;
//     sales_person_name: string;
//     target_date: string;
//     target_order: number;
//     target_amount: string;
//     target_quantity: number;
//     total_achieved: string;
//     total_achieved_percent: string;
//     target_type: string;
//     status: string;
//     target_success_commission: string;
//     created_at: string;
// }

// interface ApiResponse {
//     success: boolean;
//     data: SalesTarget[];
// }
// import React, { useState, useEffect } from "react";
// import { TrendingUp, Target, Calendar, Award, AlertCircle } from "lucide-react";
// import { SALES_TARGET_API } from "@/api/api";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { formatCurrency } from "@/lib/fotmatCurrency";


// export default function SalesTargetTracker() {
//     const [targets, setTargets] = useState<SalesTarget[]>([]);
//     const [loading, setLoading] = useState<boolean>(true);
//     const [error, setError] = useState<string | null>(null);
//     const { token } = useSelector((state: RootState) => state.user);

//     useEffect(() => {
//         const fetchTargets = async () => {
//             try {
//                 const response = await fetch(SALES_TARGET_API, {
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                         "content-type": "application/json",
//                         Accept: "application/json",
//                     },
//                 });

//                 if (!response.ok) throw new Error("Failed to fetch targets");
//                 const data: ApiResponse = await response.json();
//                 if (data.success) setTargets(data.data);
//             } catch (err) {
//                 setError(err instanceof Error ? err.message : "An error occurred");
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchTargets();
//     }, [token]);

//     if (loading) {
//         return (
//             <div className="h-48 flex items-center justify-center bg-white rounded-xl shadow-sm border border-orange-100">
//                 <div className="animate-pulse text-orange-600 font-medium">Loading Targets...</div>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-3 text-red-600">
//                 <AlertCircle size={20} />
//                 <span className="text-sm">{error}</span>
//             </div>
//         );
//     }

//     return (
//         <div className="space-y-4 w-full h-full">
//             {/* Header for the Widget */}
//             <div className="flex items-center justify-between">
//                 <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
//                     <TrendingUp className="w-5 h-5 text-orange-600" />
//                     Performance
//                 </h2>
//                 <span className="text-xs font-medium bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
//                     Current Month
//                 </span>
//             </div>

//             {targets.length === 0 ? (
//                 <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-8 text-center">
//                     <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
//                     <p className="text-gray-500 font-medium">No active targets found.</p>
//                 </div>
//             ) : (
//                 targets.map((target) => {
//                     const progress = parseFloat(target.total_achieved_percent);
//                     const achieved = parseFloat(target.total_achieved);

//                     return (
//                         <div key={target.id} className="space-y-4">
//                             {/* Main Stats Card */}
//                             <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-5 relative overflow-hidden">
//                                 {/* Background decorative blob */}
//                                 <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-orange-50 rounded-full opacity-50 pointer-events-none"></div>

//                                 {/* Progress Header */}
//                                 <div className="flex items-center justify-between mb-4 relative z-10">
//                                     <div className="flex flex-col">
//                                         <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Goal Achievement</span>
//                                         <span className="text-3xl font-extrabold text-gray-900 mt-1">{progress.toFixed(0)}%</span>
//                                     </div>
//                                     <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-sm ${progress >= 100 ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
//                                         <Award className="w-6 h-6" />
//                                     </div>
//                                 </div>

//                                 {/* Progress Bar */}
//                                 <div className="mb-4 relative z-10">
//                                     <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
//                                         <div
//                                             className={`h-full rounded-full transition-all duration-1000 ease-out ${progress >= 100 ? 'bg-green-500' : 'bg-gradient-to-r from-orange-500 to-amber-500'}`}
//                                             style={{ width: `${Math.min(progress, 100)}%` }}
//                                         />
//                                     </div>
//                                     <div className="flex justify-between mt-2 text-xs font-medium text-gray-500">
//                                         <span>{achieved.toFixed(0)} achieved</span>
//                                         <span>Target: {target.target_order}</span>
//                                     </div>
//                                 </div>

//                                 {/* Key Metrics Grid */}
//                                 <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-50 relative z-10">
//                                     <div className="bg-gray-50 rounded-lg p-3 text-center">
//                                         <span className="text-xs text-gray-500 block mb-1">Target Amount</span>
//                                         <span className="text-sm font-bold text-gray-900">{formatCurrency(target.target_amount)}</span>
//                                     </div>
//                                     <div className="bg-orange-50 rounded-lg p-3 text-center border border-orange-100">
//                                         <span className="text-xs text-orange-600 block mb-1">Commission</span>
//                                         <span className="text-sm font-bold text-orange-700">${parseFloat(target.target_success_commission).toFixed(0)}</span>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Status & Deadline */}
//                             <div className="flex gap-3">
//                                 <div className="flex-1 bg-white border border-gray-100 rounded-xl p-3 flex items-center gap-3 shadow-sm">
//                                     <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
//                                         <Calendar size={18} />
//                                     </div>
//                                     <div>
//                                         <p className="text-[10px] text-gray-500 uppercase font-bold">Deadline</p>
//                                         <p className="text-xs font-semibold text-gray-800">
//                                             {new Date(target.target_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
//                                         </p>
//                                     </div>
//                                 </div>

//                                 {/* Motivational Message */}
//                                 <div className="flex-[1.5] flex items-center justify-center bg-white border border-gray-100 rounded-xl p-3 shadow-sm text-center">
//                                     <p className="text-xs font-medium text-gray-600">
//                                         {progress >= 100 ? "🎉 Amazing work! Target hit!" :
//                                             progress >= 75 ? "🔥 So close! Push it!" :
//                                                 "💡 Keep pushing forward!"}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>
//                     );
//                 })
//             )}
//         </div>
//     );
// }


// "use client";
// import React, { useEffect, useState } from "react";
// import { Target, Calendar, Award } from "lucide-react";
// import { SALES_TARGET_API } from "@/api/api";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { formatCurrency } from "@/lib/fotmatCurrency";

// interface SalesTarget {
//     id: number;
//     sales_person_id?: number;
//     sales_person_name?: string;
//     target_date: string;
//     target_order: number;
//     target_amount: string;
//     target_quantity: number;
//     total_achieved: string;
//     total_achieved_percent: string;
//     target_success_commission: string;
//     // other fields omitted for brevity
// }

// export default function SalesTargetTracker({ compact = false }: { compact?: boolean }) {
//     const [targets, setTargets] = useState<SalesTarget[]>([]);
//     const [loading, setLoading] = useState<boolean>(true);
//     const [error, setError] = useState<string | null>(null);
//     const { token } = useSelector((s: RootState) => s.user);

//     useEffect(() => {
//         let mounted = true;
//         const fetchTargets = async () => {
//             try {
//                 setLoading(true);
//                 const res = await fetch(SALES_TARGET_API, {
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                         "content-type": "application/json",
//                         Accept: "application/json",
//                     },
//                 });

//                 if (!res.ok) throw new Error("Failed to fetch targets");
//                 const json = await res.json();

//                 if (!mounted) return;
//                 if (json?.success) setTargets(json.data || []);
//                 else setTargets([]);
//             } catch (err) {
//                 if (!mounted) return;
//                 const message = err instanceof Error ? err.message : "An error occurred";
//                 setError(message);
//                 console.error("SalesTargetTracker fetch error:", err);
//             } finally {
//                 if (mounted) setLoading(false);
//             }
//         };

//         fetchTargets();
//         return () => {
//             mounted = false;
//         };
//     }, [token]);

//     if (loading) {
//         return <div className={compact ? "py-3 text-center text-sm text-gray-500" : "p-6 text-center text-gray-500"}>Loading...</div>;
//     }

//     if (error) {
//         return <div className="p-3 text-sm text-red-500 text-center">{error}</div>;
//     }

//     if (!targets.length) {
//         return (
//             <div className={compact ? "p-3 text-center text-gray-500" : "p-6 text-center text-gray-500"}>
//                 <Target className="mx-auto mb-2 text-orange-500" />
//                 <div className="font-medium">No Targets Yet</div>
//                 <div className="text-xs text-gray-400">Sales targets will show here when available.</div>
//             </div>
//         );
//     }

//     const t = targets[0];
//     const progress = Math.min(100, Math.max(0, parseFloat(t.total_achieved_percent || "0")));
//     const achieved = parseFloat(t.total_achieved || "0");

//     return (
//         <div className={compact ? "space-y-2" : "space-y-4"}>
//             <div className="flex items-center justify-between">
//                 <div>
//                     <div className="text-sm font-semibold text-gray-800">Target Progress</div>
//                     <div className="text-xs text-gray-500">
//                         {new Date(t.target_date).toLocaleDateString("en-US", {
//                             year: "numeric",
//                             month: "long",
//                         })}
//                     </div>

//                 </div>
//                 <div className="text-lg font-bold text-orange-600">{progress.toFixed(0)}%</div>
//             </div>

//             <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
//                 <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
//             </div>

//             <div className="flex items-center justify-between text-xs text-gray-500">
//                 <div>{achieved.toFixed(0)} / {t.target_order} orders</div>
//                 <div>{Math.max(0, (t.target_order - achieved)).toFixed(0)} remaining</div>
//             </div>

//             <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100 text-center text-xs">
//                 <div>
//                     <div className="text-gray-400">Orders</div>
//                     <div className="font-semibold text-gray-900">{t.target_order}</div>
//                 </div>
//                 {/* <div>
//                     <div className="text-gray-400">Amount</div>
//                     <div className="font-semibold text-gray-900">{formatCurrency(t.target_amount)}</div>
//                 </div>
//                 <div>
//                     <div className="text-gray-400">Qty</div>
//                     <div className="font-semibold text-gray-900">{t.target_quantity}</div>
//                 </div> */}
//             </div>

//             {progress >= 100 ? (
//                 <div className="rounded-md bg-green-50 border border-green-200 p-2 text-center text-xs text-green-800 font-medium">🎉 Target Achieved</div>
//             ) : progress >= 75 ? (
//                 <div className="rounded-md bg-orange-50 border border-orange-100 p-2 text-center text-xs text-orange-800 font-medium">Almost there! Keep pushing.</div>
//             ) : null}
//         </div>
//     );
// }




"use client";
import React, { useEffect, useState } from "react";
import { Target, Coins, AlertCircle } from "lucide-react";
import { SALES_TARGET_API } from "@/api/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { formatCurrency } from "@/lib/fotmatCurrency";

interface SalesTarget {
    id: number;
    sales_person_id?: number;
    target_date: string;
    target_quantity: number;
    total_achieved: string; // "20.00000"
    total_achieved_percent: string;
    product_grade: string; // "multigrade" | "monograde"
    commission_type: string; // "fixed"
    commission_value: string; // "5.00"
    target_success_commission: string; // "100.00"
    status: string;
}

export default function SalesTargetTracker({ compact = false }: { compact?: boolean }) {
    const [targets, setTargets] = useState<SalesTarget[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const { token } = useSelector((s: RootState) => s.user);

    useEffect(() => {
        let mounted = true;
        const fetchTargets = async () => {
            try {
                setLoading(true);
                const res = await fetch(SALES_TARGET_API, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "content-type": "application/json",
                        Accept: "application/json",
                    },
                });

                if (!res.ok) throw new Error("Failed to fetch targets");
                const json = await res.json();

                if (!mounted) return;
                if (json?.success) {
                    // Sort primarily to ensure consistent order (e.g., Multigrade first, or by ID)
                    const data = json.data || [];
                    setTargets(data);
                } else {
                    setTargets([]);
                }
            } catch (err) {
                if (!mounted) return;
                const message = err instanceof Error ? err.message : "An error occurred";
                setError(message);
                console.error("SalesTargetTracker fetch error:", err);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        fetchTargets();
        return () => {
            mounted = false;
        };
    }, [token]);

    if (loading) {
        return <div className={compact ? "py-3 text-center text-sm text-gray-500" : "p-6 text-center text-gray-500"}>Loading targets...</div>;
    }

    if (error) {
        return <div className="p-3 text-sm text-red-500 text-center flex flex-col items-center"><AlertCircle className="w-4 h-4 mb-1" /> {error}</div>;
    }

    if (!targets.length) {
        return (
            <div className={compact ? "p-3 text-center text-gray-500" : "p-6 text-center text-gray-500"}>
                <Target className="mx-auto mb-2 text-orange-500" />
                <div className="font-medium">No Targets Active</div>
                <div className="text-xs text-gray-400">Sales targets will show here when assigned.</div>
            </div>
        );
    }

    // Helper to render a single target card
    const renderTargetCard = (t: SalesTarget) => {
        const achievedQty = parseFloat(t.total_achieved || "0");
        const targetQty = t.target_quantity || 1; // prevent division by zero

        // Calculate percentage based on Quantity
        let percentVal = (achievedQty / targetQty) * 100;
        // Cap visual progress bar at 100, but allow text to show higher (e.g. 200%)
        const visualProgress = Math.min(100, Math.max(0, percentVal));

        const isSuccess = percentVal >= 100;

        return (
            <div key={t.id} className="bg-white rounded-lg border border-gray-100 p-3 shadow-sm mb-3 last:mb-0 w-full h-full">
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <div className="text-sm font-bold text-gray-800 capitalize flex items-center gap-1">
                            {t.product_grade}
                            {isSuccess && <span className="text-xs font-normal text-green-600 bg-green-50 px-1.5 rounded-full border border-green-100">Achieved</span>}
                        </div>
                        <div className="text-xs text-gray-500">
                            Target Month: {new Date(t.target_date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className={`text-lg font-bold ${isSuccess ? "text-green-600" : "text-orange-600"}`}>
                            {percentVal.toFixed(0)}%
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden mb-2">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${isSuccess ? "bg-green-500" : "bg-orange-500"}`}
                        style={{ width: `${visualProgress}%` }}
                    />
                </div>

                {/* Quantity Stats */}
                <div className="flex justify-between text-xs text-gray-600 mb-3">
                    <span><span className="font-semibold">{achievedQty.toFixed(0)}</span> Achieved</span>
                    <span><span className="font-semibold">{targetQty}</span> Target Qty</span>
                </div>

                {/* Commission Details */}
                <div className="bg-gray-50 rounded p-2 text-xs border border-gray-100 grid grid-cols-2 gap-y-1 gap-x-2">
                    <div className="text-gray-500">Comm. Type:</div>
                    <div className="font-medium text-gray-900 capitalize">{t.commission_type}</div>

                    <div className="text-gray-500">Comm. Value:</div>
                    <div className="font-medium text-gray-900">{formatCurrency(t.commission_value)}</div>

                    <div className="col-span-2 mt-1 pt-1 border-t border-gray-200 flex justify-between items-center text-orange-700">
                        <span className="flex items-center gap-1"><Coins size={12} /> Total Commission:</span>
                        <span className="font-bold">{formatCurrency(t.target_success_commission)}</span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={compact ? "space-y-2" : "space-y-4"}>
            {!compact && <h3 className="text-md font-semibold text-gray-800 mb-3 flex items-center gap-2"><Target className="w-4 h-4 text-orange-600" /> Monthly Goals</h3>}

            {/* Sort: Multigrade first if needed, otherwise just map */}
            <div className="flex flex-col sm:flex-row gap-2">

                {targets.map(target => renderTargetCard(target))}
            </div>
        </div>
    );
}