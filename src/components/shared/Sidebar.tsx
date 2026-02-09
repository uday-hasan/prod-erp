// "use client";
// import React, { useState } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import {
//   LayoutDashboard,
//   History,
//   Boxes,
//   Building2,
//   Tags,
//   Palette,
//   HandCoins,
//   Truck,
//   Wrench,
//   Layers,
//   Package,
//   PackageCheck,
//   Wallet,
//   ReceiptText,
//   ListChecks,
//   Settings,
//   Database,
//   BadgePercent,
//   Store,
//   PencilRuler,
//   User,
//   Users,
//   UserCog,
//   Building,
//   CalendarCheck,
//   FileBarChart,
//   Banknote,
//   Contact,
//   Percent,
//   BarChart3,
//   ChevronDown,
//   Weight,
//   Cast,
//   ShieldQuestionMark,
//   GalleryThumbnails,
//   UserCog2,
//   Quote,
//   RectangleVertical,
//   BarChart2,
//   TrendingUp,
//   Receipt,
//   ChartLine,
//   FileStack,
//   FileSpreadsheet,
//   FilePen,
//   TrendingUpIcon,
//   Layers2,
//   Package2,
// } from "lucide-react";
// import { useSidebar } from "./AdminLayout";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import useMeta from "@/hooks/useMeta";

// interface SidebarItem {
//   title: string;
//   href: string;
//   icon: React.ComponentType<any>;
//   subdetails?: string;
//   accessKey?: string[];
//   children?: SidebarItem[];
// }

// export const sidebarItems: SidebarItem[] = [
//   {
//     title: "Home",
//     href: "/",
//     icon: LayoutDashboard,
//     subdetails: "Overview and shortcuts",
//   },
//   {
//     title: "Transections",
//     href: "/transections",
//     icon: RectangleVertical,
//     accessKey: ["orderwwwwj"],
//     subdetails: "Past sales transactions",
//   },
//   {
//     title: "Orders",
//     href: "/draft",
//     icon: FilePen,
//     accessKey: ["draft_order"],
//     subdetails: "Salesman orders",
//   },
//   {
//     title: "Invoices",
//     href: "/invoice/list",
//     icon: ReceiptText,
//     accessKey: ["order"],
//     subdetails: "Past sales records",
//     // children: [
//     //   {
//     //     title: "Pending",
//     //     href: "/sales-history/pending",
//     //     icon: FileStack,
//     //     accessKey: ["product"],
//     //   },
//     //   {
//     //     title: "Approved",
//     //     href: "/sales-history/approved",
//     //     icon: FileSpreadsheet,
//     //     accessKey: ["stock"],
//     //   },
//     // ],
//   },
//   {
//     title: "Inventory",
//     href: "/inventory",
//     icon: Package2,
//     subdetails: "Warehouse, stock, categories, colors, suppliers",
//     accessKey: [
//       "product.list",
//       "stock",
//       "category",
//       "colors",
//       "brand",
//       "supplier",
//     ],
//     children: [
//       {
//         title: "Warehouse",
//         href: "/inventory/warehouse",
//         icon: Building2,
//         accessKey: ["product.list"],
//       },
//       {
//         title: "Stock",
//         href: "/inventory/stock",
//         icon: Boxes,
//         accessKey: ["stock"],
//       },
//       {
//         title: "Category",
//         href: "/inventory/category",
//         icon: Tags,
//         accessKey: ["category"],
//       },
//       {
//         title: "Colors",
//         href: "/inventory/colors",
//         icon: Palette,
//         accessKey: ["color"],
//       },
//       {
//         title: "Brand",
//         href: "/inventory/brand",
//         icon: HandCoins,
//         accessKey: ["brand"],
//       },
//       {
//         title: "Suppliers",
//         href: "/inventory/suppliers",
//         icon: Truck,
//         accessKey: ["supplier"],
//       },
//     ],
//   },
//   {
//     title: "Manufacture",
//     href: "/make-product",
//     icon: Wrench,
//     subdetails: "Raw materials, stock, finished product",
//     accessKey: ["raw-material", "material-stock", "product-manufacture"],
//     children: [
//       {
//         title: "Raw Materials",
//         href: "/make-product/raw-materials",
//         icon: Layers,
//         accessKey: ["raw-material"],
//       },
//       {
//         title: "Stock",
//         href: "/make-product/stock",
//         icon: Package,
//         accessKey: ["material-stock"],
//       },

//       {
//         title: "Suppliers",
//         href: "/make-product/suppliers",
//         icon: Truck,
//         accessKey: ["supplier"],
//       },
//       {
//         title: "Make Product",
//         href: "/make-product/finished-product",
//         icon: PackageCheck,
//         accessKey: ["product-manufacture"],
//       },
//     ],
//   },
//   {
//     title: "Finance",
//     href: "/expenses",
//     accessKey: ["company_expense"],
//     icon: Wallet,
//     subdetails: "Regular expenses and expense types",
//     children: [
//       {
//         title: "Expenses",
//         href: "/expenses/regular-expenses",
//         icon: ReceiptText,
//         accessKey: ["company_expense.list"],
//       },
//       {
//         title: "Expenses Type",
//         href: "/expenses/expenses-type",
//         icon: ListChecks,
//         accessKey: ["expense_type.list"],
//       },
//       {
//         title: "Fixed Investment",
//         href: "/expenses/investment",
//         icon: TrendingUpIcon,
//         accessKey: ["company_expense.list"],
//       },
//       {
//         title: "Investment Type",
//         href: "/expenses/investment-type",
//         icon: Layers2,
//         accessKey: ["expense_type.list"],
//       },
//     ],
//   },
//   {
//     title: "Customer",
//     href: "/contacts/customers",
//     icon: Contact,
//     subdetails: "Contacts",
//     accessKey: ["customer"],
//   },
//   {
//     title: "Human Resource",
//     href: "/human-resource",
//     icon: Users,
//     accessKey: ["user", "role", "department", "salary"],
//     subdetails: "Human Resource",
//     children: [
//       {
//         title: "Staffs",
//         href: "/human-resource/staffs",
//         icon: User,
//         accessKey: ["user"],
//       },
//       {
//         title: "Roles",
//         href: "/human-resource/roles",
//         icon: UserCog, // instead of UserShield
//         accessKey: ["role"],
//       },
//       {
//         title: "Department",
//         href: "/human-resource/department",
//         icon: Building,
//         accessKey: ["department"],
//       },
//       // {
//       //   title: "Attendance",
//       //   href: "/human-resource/attendance",
//       //   icon: CalendarCheck,
//       // },
//       // {
//       //   title: "Attendance Report",
//       //   href: "/human-resource/attendance-report",
//       //   icon: FileBarChart,
//       // },
//       {
//         title: "Salary",
//         href: "/human-resource/payroll",
//         icon: Banknote,
//         accessKey: ["salary"],
//       },
//       // {
//       //   title: "TA-DA",
//       //   href: "/human-resource/tada",
//       //   icon: Banknote,
//       //   accessKey: ["salary"],
//       // },
//       // {
//       //   title: "Payroll Report",
//       //   href: "/human-resource/payroll-report",
//       //   icon: FileBarChart,
//       // },
//     ],
//   },

//   // {
//   //   title: "Vat History",
//   //   href: "/vat-history",
//   //   icon: Percent,
//   //   subdetails: "VAT records and history",
//   // },
//   {
//     title: "Reports",
//     href: "/reports",
//     icon: BarChart2,
//     accessKey: [
//       "report_sale.view",
//       "report_expanse.view",
//       "report_profit_loss.view",
//     ],
//     children: [
//       {
//         title: "Sales",
//         href: "/reports/sales",
//         icon: TrendingUp,
//         accessKey: ["report_sale.view"],
//       },
//       {
//         title: "Expense",
//         href: "/reports/expense-report",
//         icon: Receipt,
//         accessKey: ["report_expanse.view"],
//       },
//       {
//         title: "Profit Loss",
//         href: "/reports/profit-loss",
//         icon: ChartLine,
//         accessKey: ["report_profit_loss.view"],
//       },
//       {
//         title: "Supplier",
//         href: "/reports/investment",
//         icon: ChartLine,
//         accessKey: ["report_profit_loss.view"],
//       },
//     ],
//     subdetails: "Analytics and summaries",
//   },
//   {
//     title: "Website",
//     href: "/cms",
//     icon: Contact,
//     subdetails: "Content Management",
//     accessKey: [
//       "testimonial",
//       "company-team",
//       "company-client",
//       "fag",
//       "gallery",
//       "blog",
//       "blog-category",
//       "blog-tag",
//       "category-feature",
//     ],
//     children: [
//       {
//         title: "Blogs",
//         href: "/website/blogs",
//         icon: Cast,
//         accessKey: ["blog"],
//       },
//       {
//         title: "Featured Categories",
//         href: "/website/featured-category",
//         icon: Cast,
//         accessKey: ["category-feature"],
//       },
//       {
//         title: "FAQ's",
//         href: "/website/faq",
//         icon: ShieldQuestionMark,
//         accessKey: ["fag"],
//       },
//       {
//         title: "Gallery",
//         href: "/website/media",
//         icon: GalleryThumbnails,
//         accessKey: ["gallery"],
//       },
//       {
//         title: "Client",
//         href: "/website/client",
//         icon: UserCog2,
//         accessKey: ["company-client"],
//       },
//       {
//         title: "Team Members",
//         href: "/website/members",
//         icon: UserCog2,
//         accessKey: ["company-team"],
//       },
//       {
//         title: "Testimonials",
//         href: "/website/testimonials",
//         icon: Quote,
//         accessKey: ["testimonial"],
//       },
//     ],
//   },
//   {
//     title: "Settings",
//     href: "/settings",
//     icon: Settings,
//     subdetails: "Backup, VAT, shop settings",
//     accessKey: ["settings"],
//     children: [
//       // {
//       //   title: "Backup",
//       //   href: "/settings/backup",
//       //   icon: Database,
//       // },
//       // {
//       //   title: "VAT",
//       //   href: "/settings/vat",
//       //   icon: BadgePercent,
//       // },
//       {
//         title: "Shop Settings",
//         href: "/settings/shop-settings",
//         icon: Store,
//         accessKey: ["settings"],
//       },
//       {
//         title: "Measurement Unit",
//         href: "/settings/measurement-unit",
//         icon: PencilRuler,
//         accessKey: ["measurement-unit"],
//       },
//       // {
//       //   title: "Meta",
//       //   href: "/settings/meta",
//       //   icon: Weight,
//       // },
//       {
//         title: "Discount Type",
//         href: "/settings/discount-type",
//         icon: Percent,
//       },
//     ],
//   },
// ];

// const Sidebar: React.FC = () => {
//   const { isCollapsed } = useSidebar();
//   const [expandedItems, setExpandedItems] = useState<string[]>([]);
//   const pathname = usePathname();
//   const { roles, user } = useSelector((state: RootState) => state.user);
//   const permissions = roles?.[0]?.permissions || [];

//   const hasAccess = (keys?: string[]) => {
//     if (!keys || keys.length === 0) return true; // no key = public

//     // If user has any permission starting with any of the access keys
//     return keys.some((key) => {
//       if (key === "settings") {
//         const settings = permissions?.filter((item) => item.startsWith(key));
//         return settings?.length === 5 ? true : false;
//         // return permissions.some(
//         //   (perm) =>
//         //     perm.startsWith(key + ".create") &&
//         //     perm.startsWith(key + ".list") &&
//         //     perm.startsWith(key + ".update") &&
//         //     perm.startsWith(key + ".delete") &&
//         //     perm.startsWith(key + ".view")
//         // );
//       }
//       return permissions?.some((perm) => perm.startsWith(key));
//     });
//   };

//   const toggleExpanded = (href: string) => {
//     if (isCollapsed) return;
//     setExpandedItems((prev) =>
//       prev.includes(href)
//         ? prev.filter((item) => item !== href)
//         : [...prev, href],
//     );
//   };

//   React.useEffect(() => {
//     if (isCollapsed) {
//       setExpandedItems([]);
//     }
//   }, [isCollapsed]);

//   const isActive = (href: string) => {
//     return pathname === href;
//   };

//   const renderSidebarItem = (item: SidebarItem, level = 0) => {
//     // hide items if user doesn’t have permission
//     if (item.accessKey && !hasAccess(item.accessKey)) return null;

//     // filter visible children
//     const visibleChildren = item.children?.filter(
//       (child) => !child.accessKey || hasAccess(child.accessKey),
//     );
//     // const hasChildren = item.children && item.children.length > 0;
//     const hasChildren = visibleChildren && visibleChildren.length > 0;

//     const isExpanded = expandedItems.includes(item.href);
//     const active = isActive(item.href);

//     return (
//       <div key={item.href} className="">
//         <div
//           className={`group  relative flex items-center justify-between px-3 py-2.5 mx-2 rounded-lg transition-all duration-200 cursor-pointer ${
//             active
//               ? "bg-[#FE8007] text-white"
//               : "text-[#7D7067] hover:bg-[#FFEDE0] hover:text-[#EB6100]"
//           } ${level > 0 ? "ml-6" : ""}`}
//           onClick={() =>
//             hasChildren && !isCollapsed && toggleExpanded(item.href)
//           }
//         >
//           {hasChildren && !isCollapsed ? (
//             // Parent with children (expanded sidebar)
//             <div className="flex items-center gap-3 flex-1 min-w-0 font-semibold ">
//               <div
//                 className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
//                   active
//                     ? "text-white"
//                     : "text-gray-500 group-hover:text-[#EB6100]"
//                 }`}
//               >
//                 <item.icon
//                   size={24}
//                   className={
//                     active
//                       ? "text-white"
//                       : "text-[#7D7067] group-hover:text-[#EB6100]"
//                   }
//                 />
//               </div>
//               <div>
//                 <span
//                   className={`text-sm truncate leading-none ${
//                     active ? "font-semibold" : ""
//                   }`}
//                 >
//                   {item.title}
//                 </span>
//                 {item.subdetails && (
//                   <small className="leading-none line-clamp-1 font-light">
//                     {item.subdetails}
//                   </small>
//                 )}
//               </div>
//             </div>
//           ) : hasChildren ? (
//             <button className="flex items-center gap-3 flex-1 min-w-0 font-semibold">
//               <div
//                 className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
//                   active
//                     ? "text-white"
//                     : "text-gray-500 group-hover:text-[#EB6100]"
//                 }`}
//               >
//                 <item.icon
//                   size={24}
//                   className={
//                     active
//                       ? "text-white -ml-3"
//                       : "text-[#7D7067] group-hover:text-[#EB6100]"
//                   }
//                 />
//               </div>
//               {!isCollapsed && (
//                 <div>
//                   <span
//                     className={`text-sm truncate leading-none ${
//                       active ? "font-semibold" : ""
//                     }`}
//                   >
//                     {item.title}
//                   </span>
//                   {item.subdetails && (
//                     <small className="leading-none line-clamp-1 font-light">
//                       {item.subdetails}
//                     </small>
//                   )}
//                 </div>
//               )}
//             </button>
//           ) : (
//             <Link
//               href={item.href}
//               className="flex items-center gap-3 flex-1 min-w-0 font-semibold"
//             >
//               <div
//                 className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
//                   active
//                     ? "text-white"
//                     : "text-gray-500 group-hover:text-[#EB6100]"
//                 }`}
//               >
//                 <item.icon
//                   size={24}
//                   className={
//                     active
//                       ? "text-white"
//                       : "text-[#7D7067] group-hover:text-[#EB6100]"
//                   }
//                 />
//               </div>
//               {!isCollapsed && (
//                 <div>
//                   <span
//                     className={`text-sm truncate leading-none ${
//                       active ? "font-semibold" : "font-semibold"
//                     }`}
//                   >
//                     {item.title}
//                   </span>
//                   {item.subdetails && (
//                     <small className="leading-none line-clamp-1 font-light">
//                       {item.subdetails}
//                     </small>
//                   )}
//                 </div>
//               )}
//             </Link>
//           )}

//           {hasChildren && !isCollapsed && (
//             <div
//               className={`flex-shrink-0 transition-transform duration-200 ${
//                 isExpanded ? "rotate-180" : ""
//               }`}
//             >
//               <ChevronDown
//                 size={16}
//                 className="text-gray-400 group-hover:text-[#EB6100]"
//               />
//             </div>
//           )}

//           {/* Tooltip for collapsed sidebar */}
//           {isCollapsed && (
//             <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-sm shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
//               <div className="font-semibold mb-1">{item.title}</div>
//               {hasChildren && (
//                 <div className="mt-1 border-t border-gray-700 pt-1 space-y-1">
//                   {item.children!.map((child) => (
//                     <Link
//                       key={child.href}
//                       href={child.href}
//                       className="block text-xs text-gray-300 hover:text-white hover:underline"
//                     >
//                       {child.title}
//                     </Link>
//                   ))}
//                 </div>
//               )}
//               {/* Arrow */}
//               <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-gray-900 rotate-45"></div>
//             </div>
//           )}
//         </div>

//         {/* Expanded children (only if sidebar is open) */}
//         {hasChildren && isExpanded && !isCollapsed && (
//           <div className="mt-1 ml-4 space-y-1 ">
//             {visibleChildren!.map((child) =>
//               renderSidebarItem(child, level + 1),
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };
//   const isShwoSidebar = ["admin", "staff"].includes(user?.user_type!);
//   const { meta } = useMeta({ hasPermission: true });
//   const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");

//   return (
//     <div
//       className={`bg-white border-r border-gray-100 h-full transition-all duration-300 flex-col  ${
//         isCollapsed
//           ? isShwoSidebar
//             ? "w-16"
//             : "w-0"
//           : isShwoSidebar
//             ? "w-64"
//             : "w-0"
//       } ${isCollapsed ? "overflow-visible" : ""} ${
//         isShwoSidebar ? "hidden lg:flex flex-col" : "hidden"
//       } `}
//     >
//       {/* Header */}
//       <div className="flex-shrink-0 p-4 border-b border-gray-100">
//         <div className="flex items-center justify-between">
//           {!isCollapsed ? (
//             <div className="flex items-center justify-center gap-3 w-full">
//               {websiteLogo?.meta_value ? (
//                 <img
//                   src={websiteLogo?.meta_value}
//                   className="w-36 object-cover"
//                   alt=""
//                 />
//               ) : (
//                 <h1 className="text-xl font-semibold">CodexOilInternational</h1>
//               )}
//             </div>
//           ) : (
//             <div className="w-8 flex items-center justify-center mx-auto">
//               <img
//                 src={"/CodexFavicon.svg"}
//                 className="w-full h-full object-cover rounded-full"
//                 alt=""
//               />
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Navigation */}
//       <nav
//         className={`flex-1 py-4 space-y-1 overflow-auto hide-scrollbar ${
//           isCollapsed ? "max-w-none overflow-visible" : ""
//         }`}
//       >
//         {sidebarItems.map((item) => renderSidebarItem(item))}
//       </nav>
//     </div>
//   );
// };

// export default Sidebar;

// "use client";
// import React, { useState, useEffect, useCallback } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import {
//   LayoutDashboard,
//   Building2,
//   Boxes,
//   Tags,
//   Palette,
//   HandCoins,
//   Truck,
//   Wrench,
//   Layers,
//   Package,
//   PackageCheck,
//   Wallet,
//   ReceiptText,
//   ListChecks,
//   Settings,
//   Store,
//   PencilRuler,
//   User,
//   Users,
//   UserCog,
//   Building,
//   Banknote,
//   Contact,
//   Percent,
//   ChevronDown,
//   Cast,
//   ShieldQuestionMark,
//   GalleryThumbnails,
//   UserCog2,
//   Quote,
//   RectangleVertical,
//   BarChart2,
//   TrendingUp,
//   Receipt,
//   ChartLine,
//   FilePen,
//   TrendingUpIcon,
//   Layers2,
//   Package2,
// } from "lucide-react";
// import { useSidebar } from "./AdminLayout";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import useMeta from "@/hooks/useMeta";
// import { GROUPED_NOTIFICATIONS_API } from "@/api/api";

// interface SidebarItem {
//   title: string;
//   href: string;
//   icon: React.ComponentType<any>;
//   subdetails?: string;
//   accessKey?: string[];
//   children?: SidebarItem[];
// }

// export const sidebarItems: SidebarItem[] = [
//   {
//     title: "Home",
//     href: "/",
//     icon: LayoutDashboard,
//     subdetails: "Overview and shortcuts",
//   },
//   {
//     title: "Transections",
//     href: "/transections",
//     icon: RectangleVertical,
//     accessKey: ["orderwwwwj"],
//     subdetails: "Past sales transactions",
//   },
//   {
//     title: "Orders",
//     href: "/draft",
//     icon: FilePen,
//     accessKey: ["draft_order", "draft_order.approve"],
//     subdetails: "Salesman orders",
//   },
//   {
//     title: "Invoices",
//     href: "/invoice/list",
//     icon: ReceiptText,
//     accessKey: ["order", "order.approve"],
//     subdetails: "Past sales records",
//   },
//   {
//     title: "Inventory",
//     href: "/inventory",
//     icon: Package2,
//     subdetails: "Warehouse, stock, categories, colors, suppliers",
//     accessKey: [
//       "product.list",
//       "stock",
//       "category",
//       "colors",
//       "brand",
//       "supplier",
//     ],
//     children: [
//       {
//         title: "Warehouse",
//         href: "/inventory/warehouse",
//         icon: Building2,
//         accessKey: ["product.list"],
//       },
//       {
//         title: "Stock",
//         href: "/inventory/stock",
//         icon: Boxes,
//         accessKey: ["stock", "stock.approve"],
//       },
//       {
//         title: "Category",
//         href: "/inventory/category",
//         icon: Tags,
//         accessKey: ["category"],
//       },
//       {
//         title: "Colors",
//         href: "/inventory/colors",
//         icon: Palette,
//         accessKey: ["color"],
//       },
//       {
//         title: "Brand",
//         href: "/inventory/brand",
//         icon: HandCoins,
//         accessKey: ["brand"],
//       },
//       {
//         title: "Suppliers",
//         href: "/inventory/suppliers",
//         icon: Truck,
//         accessKey: ["supplier"],
//       },
//     ],
//   },
//   {
//     title: "Manufacture",
//     href: "/make-product",
//     icon: Wrench,
//     subdetails: "Raw materials, stock, finished product",
//     accessKey: ["raw-material", "material-stock", "product-manufacture"],
//     children: [
//       {
//         title: "Raw Materials",
//         href: "/make-product/raw-materials",
//         icon: Layers,
//         accessKey: ["raw-material"],
//       },
//       {
//         title: "Stock",
//         href: "/make-product/stock",
//         icon: Package,
//         accessKey: ["material-stock", "material_stock.approve"],
//       },
//       {
//         title: "Suppliers",
//         href: "/make-product/suppliers",
//         icon: Truck,
//         accessKey: ["supplier"],
//       },
//       {
//         title: "Make Product",
//         href: "/make-product/finished-product",
//         icon: PackageCheck,
//         accessKey: ["product-manufacture", "product_manufacture.approve"],
//       },
//     ],
//   },
//   {
//     title: "Finance",
//     href: "/expenses",
//     accessKey: ["company_expense"],
//     icon: Wallet,
//     subdetails: "Regular expenses and expense types",
//     children: [
//       {
//         title: "Expenses",
//         href: "/expenses/regular-expenses",
//         icon: ReceiptText,
//         accessKey: ["company_expense.list", "company_expense.approve"],
//       },
//       {
//         title: "Expenses Type",
//         href: "/expenses/expenses-type",
//         icon: ListChecks,
//         accessKey: ["expense_type.list"],
//       },
//       {
//         title: "Fixed Investment",
//         href: "/expenses/investment",
//         icon: TrendingUpIcon,
//         accessKey: ["company_expense.list"],
//       },
//       {
//         title: "Investment Type",
//         href: "/expenses/investment-type",
//         icon: Layers2,
//         accessKey: ["expense_type.list"],
//       },
//     ],
//   },
//   {
//     title: "Customer",
//     href: "/contacts/customers",
//     icon: Contact,
//     subdetails: "Contacts",
//     accessKey: ["customer"],
//   },
//   {
//     title: "Human Resource",
//     href: "/human-resource",
//     icon: Users,
//     accessKey: ["user", "role", "department", "salary"],
//     subdetails: "Human Resource",
//     children: [
//       {
//         title: "Staffs",
//         href: "/human-resource/staffs",
//         icon: User,
//         accessKey: ["user"],
//       },
//       {
//         title: "Roles",
//         href: "/human-resource/roles",
//         icon: UserCog,
//         accessKey: ["role"],
//       },
//       {
//         title: "Department",
//         href: "/human-resource/department",
//         icon: Building,
//         accessKey: ["department"],
//       },
//       {
//         title: "Salary",
//         href: "/human-resource/payroll",
//         icon: Banknote,
//         accessKey: ["salary", "salary.approve"],
//       },
//     ],
//   },
//   {
//     title: "Reports",
//     href: "/reports",
//     icon: BarChart2,
//     accessKey: [
//       "report_sale.view",
//       "report_expanse.view",
//       "report_profit_loss.view",
//     ],
//     children: [
//       {
//         title: "Sales",
//         href: "/reports/sales",
//         icon: TrendingUp,
//         accessKey: ["report_sale.view"],
//       },
//       {
//         title: "Expense",
//         href: "/reports/expense-report",
//         icon: Receipt,
//         accessKey: ["report_expanse.view"],
//       },
//       {
//         title: "Profit Loss",
//         href: "/reports/profit-loss",
//         icon: ChartLine,
//         accessKey: ["report_profit_loss.view"],
//       },
//       {
//         title: "Supplier",
//         href: "/reports/investment",
//         icon: ChartLine,
//         accessKey: ["report_profit_loss.view"],
//       },
//     ],
//     subdetails: "Analytics and summaries",
//   },
//   {
//     title: "Website",
//     href: "/cms",
//     icon: Contact,
//     subdetails: "Content Management",
//     accessKey: [
//       "testimonial",
//       "company-team",
//       "company-client",
//       "fag",
//       "gallery",
//       "blog",
//       "blog-category",
//       "blog-tag",
//       "category-feature",
//     ],
//     children: [
//       {
//         title: "Blogs",
//         href: "/website/blogs",
//         icon: Cast,
//         accessKey: ["blog"],
//       },
//       {
//         title: "Featured Categories",
//         href: "/website/featured-category",
//         icon: Cast,
//         accessKey: ["category-feature"],
//       },
//       {
//         title: "FAQ's",
//         href: "/website/faq",
//         icon: ShieldQuestionMark,
//         accessKey: ["fag"],
//       },
//       {
//         title: "Gallery",
//         href: "/website/media",
//         icon: GalleryThumbnails,
//         accessKey: ["gallery"],
//       },
//       {
//         title: "Client",
//         href: "/website/client",
//         icon: UserCog2,
//         accessKey: ["company-client"],
//       },
//       {
//         title: "Team Members",
//         href: "/website/members",
//         icon: UserCog2,
//         accessKey: ["company-team"],
//       },
//       {
//         title: "Testimonials",
//         href: "/website/testimonials",
//         icon: Quote,
//         accessKey: ["testimonial"],
//       },
//     ],
//   },
//   {
//     title: "Settings",
//     href: "/settings",
//     icon: Settings,
//     subdetails: "Backup, VAT, shop settings",
//     accessKey: ["settings"],
//     children: [
//       {
//         title: "Shop Settings",
//         href: "/settings/shop-settings",
//         icon: Store,
//         accessKey: ["settings"],
//       },
//       {
//         title: "Measurement Unit",
//         href: "/settings/measurement-unit",
//         icon: PencilRuler,
//         accessKey: ["measurement-unit"],
//       },
//       {
//         title: "Discount Type",
//         href: "/settings/discount-type",
//         icon: Percent,
//       },
//     ],
//   },
// ];

// const Sidebar: React.FC = () => {
//   const router = useRouter();
//   const { isCollapsed } = useSidebar();
//   const [expandedItems, setExpandedItems] = useState<string[]>([]);
//   const [unreadCounts, setUnreadCounts] = useState<any>({});
//   const pathname = usePathname();
//   const { roles, user, token } = useSelector((state: RootState) => state.user);
//   const permissions = roles?.[0]?.permissions || [];

//   // 1. Reusable fetch function
//   const fetchNotifications = useCallback(async () => {
//     if (!token) return;
//     try {
//       const response = await fetch(GROUPED_NOTIFICATIONS_API, {
//         method: "GET",
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//       });
//       const data = await response.json();
//       if (data.success) {
//         setUnreadCounts(data.unread);
//       }
//     } catch (error) {
//       console.error("Failed to fetch notifications:", error);
//     }
//   }, [token]);

//   // 2. Initial fetch + Event Listener for dynamic updates
//   useEffect(() => {
//     fetchNotifications();

//     // Listen for custom event from other components
//     window.addEventListener("refresh-sidebar-counts", fetchNotifications);

//     return () => {
//       window.removeEventListener("refresh-sidebar-counts", fetchNotifications);
//     };
//   }, [fetchNotifications]);

//   // 2. Helper to get notification count by path
//   const getBadgeCount = (href: string) => {
//     const mapping: Record<string, number> = {
//       "/draft": unreadCounts?.draft_orders || 0,
//       "/invoice/list": unreadCounts?.orders || 0,
//       "/human-resource/payroll": unreadCounts?.salaries || 0,
//       "/expenses/regular-expenses": unreadCounts?.company_expenses || 0,
//       "/make-product/finished-product": unreadCounts?.product_manufactures || 0,
//       "/inventory/stock": unreadCounts?.stocks || 0,
//       "/make-product/stock": unreadCounts?.material_stocks || 0,
//     };
//     return mapping[href] || 0;
//   };

//   const hasAccess = (keys?: string[]) => {
//     if (!keys || keys.length === 0) return true;
//     return keys.some((key) => {
//       if (key === "settings") {
//         const settings = permissions?.filter((item) => item.startsWith(key));
//         return settings?.length === 5;
//       }
//       return permissions?.some((perm) => perm.startsWith(key));
//     });
//   };

//   const toggleExpanded = (href: string) => {
//     if (isCollapsed) return;
//     setExpandedItems((prev) =>
//       prev.includes(href)
//         ? prev.filter((item) => item !== href)
//         : [...prev, href],
//     );
//   };

//   useEffect(() => {
//     if (isCollapsed) {
//       setExpandedItems([]);
//     }
//   }, [isCollapsed]);

//   const isActive = (href: string) => pathname === href;

//   const renderSidebarItem = (item: SidebarItem, level = 0) => {
//     if (item.accessKey && !hasAccess(item.accessKey)) return null;

//     const visibleChildren = item.children?.filter(
//       (child) => !child.accessKey || hasAccess(child.accessKey),
//     );
//     const hasChildren = visibleChildren && visibleChildren.length > 0;
//     const isExpanded = expandedItems.includes(item.href);
//     const active = isActive(item.href);
//     const badgeCount = getBadgeCount(item.href);

//     // Common item content
//     const ItemContent = (
//       <div className="flex items-center gap-3 flex-1 min-w-0 font-semibold">
//         <div
//           className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
//             active ? "text-white" : "text-gray-500 group-hover:text-[#EB6100]"
//           }`}
//         >
//           <item.icon
//             size={24}
//             className={
//               active
//                 ? "text-white"
//                 : "text-[#7D7067] group-hover:text-[#EB6100]"
//             }
//           />
//         </div>
//         {!isCollapsed && (
//           <div className="flex flex-1 justify-between items-center overflow-hidden">
//             <div className="truncate">
//               <span
//                 className={`text-sm truncate block leading-none ${active ? "font-bold" : ""}`}
//               >
//                 {item.title}
//               </span>
//               {item.subdetails && (
//                 <small className="leading-none line-clamp-1 font-light opacity-80">
//                   {item.subdetails}
//                 </small>
//               )}
//             </div>
//             {/* Badge */}
//             {badgeCount > 0 && (
//               <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-2">
//                 {badgeCount}
//               </span>
//             )}
//           </div>
//         )}
//       </div>
//     );

//     const containerClasses = `group relative flex items-center justify-between px-3 py-2.5 mx-2 rounded-lg transition-all duration-200 cursor-pointer ${
//       active
//         ? "bg-[#FE8007] text-white"
//         : "text-[#7D7067] hover:bg-[#FFEDE0] hover:text-[#EB6100]"
//     } ${level > 0 ? "ml-6" : ""}`;

//     return (
//       <div key={item.href}>
//         {hasChildren ? (
//           /* Parent Item with Clickable Row for Toggle */
//           <div
//             className={containerClasses}
//             onClick={() => toggleExpanded(item.href)}
//           >
//             {ItemContent}
//             {!isCollapsed && (
//               <div
//                 className={`flex-shrink-0 transition-transform duration-200 ${
//                   isExpanded ? "rotate-180" : ""
//                 }`}
//               >
//                 <ChevronDown
//                   size={16}
//                   className={
//                     active
//                       ? "text-white"
//                       : "text-gray-400 group-hover:text-[#EB6100]"
//                   }
//                 />
//               </div>
//             )}

//             {/* Tooltip for collapsed sidebar */}
//             {isCollapsed && (
//               <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-sm shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
//                 <div className="font-semibold mb-1">{item.title}</div>
//                 <div className="mt-1 border-t border-gray-700 pt-1 space-y-1">
//                   {visibleChildren.map((child) => (
//                     <div
//                       key={child.href}
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         router.push(child.href);
//                       }}
//                       className="block text-xs text-gray-300 hover:text-white hover:underline cursor-pointer"
//                     >
//                       {child.title}
//                     </div>
//                   ))}
//                 </div>
//                 <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-gray-900 rotate-45"></div>
//               </div>
//             )}
//           </div>
//         ) : (
//           /* Leaf Item with Clickable Row for Navigation */
//           <Link href={item.href} className={containerClasses}>
//             {ItemContent}
//             {isCollapsed && (
//               <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-sm shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
//                 <div className="font-semibold">{item.title}</div>
//                 <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-gray-900 rotate-45"></div>
//               </div>
//             )}
//             {/* Collapsed Badge Dot */}
//             {isCollapsed && badgeCount > 0 && (
//               <span className="absolute top-2 right-2 flex h-2 w-2">
//                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
//                 <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
//               </span>
//             )}
//           </Link>
//         )}

//         {/* Expanded children */}
//         {hasChildren && isExpanded && !isCollapsed && (
//           <div className="mt-1 ml-4 space-y-1">
//             {visibleChildren.map((child) =>
//               renderSidebarItem(child, level + 1),
//             )}
//           </div>
//         )}
//       </div>
//     );
//   };

//   const isShowSidebar = ["admin", "staff"].includes(user?.user_type!);
//   const { meta } = useMeta({ hasPermission: true });
//   const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");

//   return (
//     <div
//       className={`bg-white border-r border-gray-100 h-full transition-all duration-300 flex-col ${
//         isCollapsed
//           ? isShowSidebar
//             ? "w-16"
//             : "w-0"
//           : isShowSidebar
//             ? "w-64"
//             : "w-0"
//       } ${isCollapsed ? "overflow-visible" : ""} ${
//         isShowSidebar ? "hidden lg:flex flex-col" : "hidden"
//       }`}
//     >
//       {/* Header */}
//       <div className="flex-shrink-0 p-4 border-b border-gray-100">
//         <div className="flex items-center justify-between">
//           {!isCollapsed ? (
//             <div className="flex items-center justify-center gap-3 w-full">
//               <Link href={"/"}>
//                 {websiteLogo?.meta_value ? (
//                   <img
//                     src={websiteLogo?.meta_value}
//                     className="w-36 object-cover"
//                     alt="Logo"
//                   />
//                 ) : (
//                   <h1 className="text-xl font-semibold">
//                     CodexOilInternational
//                   </h1>
//                 )}
//               </Link>
//             </div>
//           ) : (
//             <div className="w-8 flex items-center justify-center mx-auto">
//               <img
//                 src={"/CodexFavicon.svg"}
//                 className="w-full h-full object-cover rounded-full"
//                 alt="Icon"
//               />
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Navigation */}
//       <nav
//         className={`flex-1 py-4 space-y-1 overflow-auto hide-scrollbar ${
//           isCollapsed ? "max-w-none overflow-visible" : ""
//         }`}
//       >
//         {sidebarItems.map((item) => renderSidebarItem(item))}
//       </nav>
//     </div>
//   );
// };

// export default Sidebar;

"use client";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Boxes,
  Tags,
  Palette,
  HandCoins,
  Truck,
  Wrench,
  Layers,
  Package,
  PackageCheck,
  Wallet,
  ReceiptText,
  ListChecks,
  Settings,
  Store,
  PencilRuler,
  User,
  Users,
  UserCog,
  Building,
  Banknote,
  Contact,
  Percent,
  ChevronDown,
  Cast,
  ShieldQuestionMark,
  GalleryThumbnails,
  UserCog2,
  Quote,
  RectangleVertical,
  BarChart2,
  TrendingUp,
  Receipt,
  ChartLine,
  FilePen,
  TrendingUpIcon,
  Layers2,
  Package2,
} from "lucide-react";
import { useSidebar } from "./AdminLayout";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import useMeta from "@/hooks/useMeta";
import { GROUPED_NOTIFICATIONS_API } from "@/api/api";

interface SidebarItem {
  title: string;
  href: string;
  icon: React.ComponentType<any>;
  subdetails?: string;
  accessKey?: string[];
  children?: SidebarItem[];
}

export const sidebarItems: SidebarItem[] = [
  {
    title: "Home",
    href: "/",
    icon: LayoutDashboard,
    subdetails: "Overview and shortcuts",
  },
  {
    title: "Transections",
    href: "/transections",
    icon: RectangleVertical,
    accessKey: ["orderwwwwj"],
    subdetails: "Past sales transactions",
  },
  {
    title: "Orders",
    href: "/draft",
    icon: FilePen,
    accessKey: ["draft_order", "draft_order.approve"],
    subdetails: "Salesman orders",
  },
  {
    title: "Invoices",
    href: "/invoice/list",
    icon: ReceiptText,
    accessKey: ["order", "order.approve"],
    subdetails: "Past sales records",
  },
  {
    title: "Inventory",
    href: "/inventory",
    icon: Package2,
    subdetails: "Warehouse, stock, etc.",
    accessKey: [
      "product.list",
      "stock",
      "category",
      "colors",
      "brand",
      "supplier",
    ],
    children: [
      {
        title: "Warehouse",
        href: "/inventory/warehouse",
        icon: Building2,
        accessKey: ["product.list"],
      },
      {
        title: "Stock",
        href: "/inventory/stock",
        icon: Boxes,
        accessKey: ["stock", "stock.approve"],
      },
      {
        title: "Category",
        href: "/inventory/category",
        icon: Tags,
        accessKey: ["category"],
      },
      {
        title: "Colors",
        href: "/inventory/colors",
        icon: Palette,
        accessKey: ["color"],
      },
      {
        title: "Brand",
        href: "/inventory/brand",
        icon: HandCoins,
        accessKey: ["brand"],
      },
      {
        title: "Suppliers",
        href: "/inventory/suppliers",
        icon: Truck,
        accessKey: ["supplier"],
      },
    ],
  },
  {
    title: "Manufacture",
    href: "/make-product",
    icon: Wrench,
    subdetails: "Raw materials & product",
    accessKey: ["raw-material", "material-stock", "product-manufacture"],
    children: [
      {
        title: "Raw Materials",
        href: "/make-product/raw-materials",
        icon: Layers,
        accessKey: ["raw-material"],
      },
      {
        title: "Stock",
        href: "/make-product/stock",
        icon: Package,
        accessKey: ["material-stock", "material_stock.approve"],
      },
      {
        title: "Suppliers",
        href: "/make-product/suppliers",
        icon: Truck,
        accessKey: ["supplier"],
      },
      {
        title: "Make Product",
        href: "/make-product/finished-product",
        icon: PackageCheck,
        accessKey: ["product-manufacture", "product_manufacture.approve"],
      },
    ],
  },
  {
    title: "Finance",
    href: "/expenses",
    accessKey: ["company_expense"],
    icon: Wallet,
    subdetails: "Expenses and investment",
    children: [
      {
        title: "Expenses",
        href: "/expenses/regular-expenses",
        icon: ReceiptText,
        accessKey: ["company_expense.list", "company_expense.approve"],
      },
      {
        title: "Expenses Type",
        href: "/expenses/expenses-type",
        icon: ListChecks,
        accessKey: ["expense_type.list"],
      },
      {
        title: "Fixed Investment",
        href: "/expenses/investment",
        icon: TrendingUpIcon,
        accessKey: ["company_expense.list"],
      },
      {
        title: "Investment Type",
        href: "/expenses/investment-type",
        icon: Layers2,
        accessKey: ["expense_type.list"],
      },
    ],
  },
  {
    title: "Customer",
    href: "/contacts/customers",
    icon: Contact,
    subdetails: "Contacts",
    accessKey: ["customer"],
  },
  {
    title: "Human Resource",
    href: "/human-resource",
    icon: Users,
    accessKey: ["user", "role", "department", "salary"],
    subdetails: "Staff & Payroll",
    children: [
      {
        title: "Staffs",
        href: "/human-resource/staffs",
        icon: User,
        accessKey: ["user"],
      },
      {
        title: "Roles",
        href: "/human-resource/roles",
        icon: UserCog,
        accessKey: ["role"],
      },
      {
        title: "Department",
        href: "/human-resource/department",
        icon: Building,
        accessKey: ["department"],
      },
      {
        title: "Salary",
        href: "/human-resource/payroll",
        icon: Banknote,
        accessKey: ["salary", "salary.approve"],
      },
    ],
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart2,
    accessKey: [
      "report_sale.view",
      "report_expanse.view",
      "report_profit_loss.view",
    ],
    children: [
      {
        title: "Sales",
        href: "/reports/sales",
        icon: TrendingUp,
        accessKey: ["report_sale.view"],
      },
      {
        title: "Expense",
        href: "/reports/expense-report",
        icon: Receipt,
        accessKey: ["report_expanse.view"],
      },
      {
        title: "Profit Loss",
        href: "/reports/profit-loss",
        icon: ChartLine,
        accessKey: ["report_profit_loss.view"],
      },
      {
        title: "Supplier",
        href: "/reports/investment",
        icon: ChartLine,
        accessKey: ["report_profit_loss.view"],
      },
    ],
    subdetails: "Analytics and summaries",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    subdetails: "Units & Config",
    accessKey: ["settings"],
    children: [
      {
        title: "Shop Settings",
        href: "/settings/shop-settings",
        icon: Store,
        accessKey: ["settings"],
      },
      {
        title: "Measurement Unit",
        href: "/settings/measurement-unit",
        icon: PencilRuler,
        accessKey: ["measurement-unit"],
      },
      {
        title: "Discount Type",
        href: "/settings/discount-type",
        icon: Percent,
      },
    ],
  },
];

const Sidebar: React.FC = () => {
  const router = useRouter();
  const { isCollapsed } = useSidebar();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [unreadCounts, setUnreadCounts] = useState<any>({});
  const pathname = usePathname();
  const { roles, user, token } = useSelector((state: RootState) => state.user);
  const permissions = roles?.[0]?.permissions || [];

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch(GROUPED_NOTIFICATIONS_API, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (data.success) setUnreadCounts(data.unread);
    } catch (error) {
      console.error("Failed notification fetch", error);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
    window.addEventListener("refresh-sidebar-counts", fetchNotifications);
    return () =>
      window.removeEventListener("refresh-sidebar-counts", fetchNotifications);
  }, [fetchNotifications]);

  const hasAccess = useCallback(
    (keys?: string[]) => {
      if (!keys || keys.length === 0) return true;
      return keys.some((key) => {
        if (key === "settings")
          return (
            permissions?.filter((item) => item.startsWith(key))?.length === 5
          );
        return permissions?.some((perm) => perm.startsWith(key));
      });
    },
    [permissions],
  );

  const getSingleBadgeCount = (href: string) => {
    const mapping: Record<string, number> = {
      "/draft": unreadCounts?.draft_orders || 0,
      "/invoice/list": unreadCounts?.orders || 0,
      "/human-resource/payroll": unreadCounts?.salaries || 0,
      "/expenses/regular-expenses": unreadCounts?.company_expenses || 0,
      "/make-product/finished-product": unreadCounts?.product_manufactures || 0,
      "/inventory/stock": unreadCounts?.stocks || 0,
      "/make-product/stock": unreadCounts?.material_stocks || 0,
    };
    return mapping[href] || 0;
  };

  const getItemCount = (item: SidebarItem): number => {
    let count = getSingleBadgeCount(item.href);
    if (item.children) {
      count += item.children.reduce(
        (acc, child) =>
          !child.accessKey || hasAccess(child.accessKey)
            ? acc + getItemCount(child)
            : acc,
        0,
      );
    }
    return count;
  };

  const toggleExpanded = (href: string) => {
    if (isCollapsed) return;
    setExpandedItems((prev) =>
      prev.includes(href)
        ? prev.filter((item) => item !== href)
        : [...prev, href],
    );
  };

  useEffect(() => {
    if (isCollapsed) setExpandedItems([]);
  }, [isCollapsed]);

  const isActive = (href: string) => pathname === href;

  const renderSidebarItem = (item: SidebarItem, level = 0) => {
    if (item.accessKey && !hasAccess(item.accessKey)) return null;

    const visibleChildren = item.children?.filter(
      (child) => !child.accessKey || hasAccess(child.accessKey),
    );
    const hasChildren = visibleChildren && visibleChildren.length > 0;
    const isExpanded = expandedItems.includes(item.href);
    const active = isActive(item.href);
    const totalBadgeCount = getItemCount(item);

    const ItemContent = (
      <div className="flex items-center gap-3 flex-1 min-w-0 font-semibold">
        <div
          className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${active ? "text-white" : "text-gray-500 group-hover:text-[#EB6100]"}`}
        >
          <item.icon
            size={24}
            className={
              active
                ? "text-white"
                : "text-[#7D7067] group-hover:text-[#EB6100]"
            }
          />
        </div>
        {!isCollapsed && (
          <div className="flex flex-1 justify-between items-center overflow-hidden">
            <div className="truncate">
              <span
                className={`text-sm truncate  leading-none flex items-center ${active ? "font-bold" : ""}`}
              >
                <span>{item.title}</span>
                {/* Notification Badge */}
                {totalBadgeCount > 0 && (
                  <span
                    className={`flex items-center justify-center px-1.5 min-w-[20px] h-5 rounded-full text-[10px] font-bold ml-2 shadow-sm ${
                      active
                        ? "bg-white text-[#FE8007]"
                        : "bg-red-500 text-white"
                    }`}
                  >
                    {totalBadgeCount > 99 ? "99+" : totalBadgeCount}
                  </span>
                )}
              </span>
              {item.subdetails && (
                <small className="leading-none line-clamp-1 font-light opacity-80 mt-1 block">
                  {item.subdetails}
                </small>
              )}
            </div>
          </div>
        )}
      </div>
    );

    const containerClasses = `group relative flex items-center justify-between px-3 py-2.5 mx-2 rounded-lg transition-all duration-200 cursor-pointer ${
      active
        ? "bg-[#FE8007] text-white"
        : "text-[#7D7067] hover:bg-[#FFEDE0] hover:text-[#EB6100]"
    } ${level > 0 ? "ml-6" : ""}`;

    return (
      <div key={item.href}>
        {hasChildren ? (
          <div
            className={containerClasses}
            onClick={() => toggleExpanded(item.href)}
          >
            {ItemContent}
            {!isCollapsed && (
              <div
                className={`flex-shrink-0 ml-2 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
              >
                <ChevronDown
                  size={16}
                  className={
                    active
                      ? "text-white"
                      : "text-gray-400 group-hover:text-[#EB6100]"
                  }
                />
              </div>
            )}
            {/* Collapsed Badge Indicator */}
            {isCollapsed && totalBadgeCount > 0 && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </div>
        ) : (
          <Link href={item.href} className={containerClasses}>
            {ItemContent}
            {isCollapsed && totalBadgeCount > 0 && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </Link>
        )}

        {hasChildren && isExpanded && !isCollapsed && (
          <div className="mt-1 ml-4 space-y-1">
            {visibleChildren.map((child) =>
              renderSidebarItem(child, level + 1),
            )}
          </div>
        )}
      </div>
    );
  };

  const isShowSidebar = ["admin", "staff"].includes(user?.user_type!);
  const { meta } = useMeta({ hasPermission: true });
  const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");

  return (
    <div
      className={`bg-white border-r border-gray-100 h-full transition-all duration-300 flex-col flex ${
        isCollapsed
          ? isShowSidebar
            ? "w-16"
            : "w-0"
          : isShowSidebar
            ? "w-64"
            : "w-0"
      } ${isShowSidebar ? "hidden lg:flex" : "hidden"}`}
    >
      <div className="flex-shrink-0 p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          {!isCollapsed ? (
            <div className="flex items-center justify-center gap-3 w-full">
              <Link href={"/"}>
                {websiteLogo?.meta_value ? (
                  <img
                    src={websiteLogo?.meta_value}
                    className="w-36 object-cover"
                    alt="Logo"
                  />
                ) : (
                  <h1 className="text-xl font-semibold">
                    CodexOilInternational
                  </h1>
                )}
              </Link>
            </div>
          ) : (
            <div className="w-8 flex items-center justify-center mx-auto">
              <img
                src={"/CodexFavicon.svg"}
                className="w-full h-full object-cover rounded-full"
                alt="Icon"
              />
            </div>
          )}
        </div>
      </div>

      <nav
        className={`flex-1 py-4 space-y-1 overflow-auto hide-scrollbar ${isCollapsed ? "max-w-none overflow-visible" : ""}`}
      >
        {sidebarItems.map((item) => renderSidebarItem(item))}
      </nav>
    </div>
  );
};

export default Sidebar;
