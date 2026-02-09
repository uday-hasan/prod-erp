"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import useCheckPermission from "@/hooks/useCheckPermission";
import { StatCard, SalesDashboard } from "@/components/home";
import {
  Package,
  Warehouse,
  ShoppingCart,
  Truck,
  Users as UsersIcon,
  FileText,
  Box,
  PackageOpen,
  Hammer,
  Receipt as ReceiptIcon,
  Settings,
  UserCog,
  Receipt,
  Users,
  LayoutDashboard,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Wallet,
  RotateCcw,
  Building2,
  PiggyBank,
  Layers,
  AlertTriangle,
  Database,
} from "lucide-react";

import { DASHBOARD_SALES_API } from "@/api/api";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { useRouter } from "next/navigation";

// 1. Define specific interfaces based on your API response objects
interface AdminStats {
  total_sales_count: number;
  total_sales_product: number;
  total_sales_amount: number;
  total_due_amount: number;
  // total_company_expense: number | string;
  // total_sale_profit: number;
  // gross_profit: number;
  fixed_investment: number;
  // total_product_sale: number;
  // product_investment: number;
  total_investment: number;
}

interface SalesStats {
  total_draft_order: number;
  total_draft_product: number;
  total_draft_amount: number;
  total_invoice: number;
  total_invoice_amount: number;
  total_invoice_due: number;
  total_invoice_refund: number;
  total_sold_product: number;
  total_due_count: number;
}

interface OrderItem {
  order_id: number;
  order_number: string;
  created_at: string;
  grand_total: number;
  paid_amount: number;
  due_amount: number;
  customer_id: number;
  order: null | {
    status: string;
  };
}

interface CategoryItem {
  label: string;
  href?: string;
  gradient?: string;
  icon?: React.ComponentType<{ className?: string }>;
  access: string;
}

// const defaultItems: CategoryItem[] = [
//   {
//     label: "Products",
//     href: "/inventory/warehouse",
//     gradient: "from-orange-500 to-red-500",
//     icon: Package,
//     access: "product.list",
//   },
//   {
//     label: "Stock",
//     href: "/inventory/stock",
//     gradient: "from-amber-500 to-orange-500",
//     icon: Warehouse,
//     access: "stock.list",
//   },
//   {
//     label: "Orders",
//     href: "/draft",
//     gradient: "from-orange-600 to-red-600",
//     icon: ShoppingCart,
//     access: "draft_order.list",
//   },
//   {
//     label: "Suppliers",
//     href: "/inventory/suppliers",
//     gradient: "from-yellow-500 to-orange-500",
//     icon: Truck,
//     access: "supplier.list",
//   },
//   {
//     label: "Customers",
//     href: "/contacts/customers",
//     gradient: "from-orange-400 to-amber-500",
//     icon: Users,
//     access: "customer.list",
//   },
//   {
//     label: "Report",
//     href: "/reports",
//     gradient: "from-amber-600 to-orange-600",
//     icon: FileText,
//     access: "report_sale.view",
//   },
//   {
//     label: "Raw Materials",
//     href: "/make-product/raw-materials",
//     gradient: "from-orange-500 to-yellow-500",
//     icon: Box,
//     access: "raw-material.list",
//   },
//   {
//     label: "Raw Stock",
//     href: "/make-product/stock",
//     gradient: "from-red-500 to-orange-500",
//     icon: PackageOpen,
//     access: "material-stock.list",
//   },
//   {
//     label: "Make Product",
//     href: "/make-product/finished-product",
//     gradient: "from-amber-500 to-red-500",
//     icon: Hammer,
//     access: "product-manufacture.list",
//   },
//   {
//     label: "Make Invoice",
//     href: "/invoice",
//     gradient: "from-yellow-600 to-orange-600",
//     icon: Receipt,
//     access: "order.create",
//   },
//   {
//     label: "Settings",
//     href: "/settings/shop-settings",
//     gradient: "from-orange-600 to-amber-600",
//     icon: Settings,
//     access: "settings.list",
//   },
//   {
//     label: "Staffs",
//     href: "/human-resource/staffs",
//     gradient: "from-amber-400 to-orange-400",
//     icon: UserCog,
//     access: "user.list",
//   },
// ];
const defaultItems: CategoryItem[] = [
  {
    label: "Products",
    href: "/inventory/warehouse",
    gradient: "to-[#ffffff] from-[#FFF6EB]", // index 0 (even)
    icon: Package,
    access: "product.list",
  },
  {
    label: "Stock",
    href: "/inventory/stock",
    gradient: "to-[#ffffff] from-[#EBF2FF]", // index 1 (odd)
    icon: Warehouse,
    access: "stock.list",
  },
  {
    label: "Orders",
    href: "/draft",
    gradient: "to-[#ffffff] from-[#FFF6EB]", // index 2
    icon: ShoppingCart,
    access: "draft_order.list",
  },
  {
    label: "Suppliers",
    href: "/inventory/suppliers",
    gradient: "to-[#ffffff] from-[#EBF2FF]", // index 3
    icon: Truck,
    access: "supplier.list",
  },
  {
    label: "Customers",
    href: "/contacts/customers",
    gradient: "to-[#ffffff] from-[#FFF6EB]", // index 4
    icon: Users,
    access: "customer.list",
  },
  {
    label: "Report",
    href: "/reports",
    gradient: "to-[#ffffff] from-[#EBF2FF]", // index 5
    icon: FileText,
    access: "report_sale.view",
  },

  {
    label: "Raw Stock",
    href: "/make-product/stock",
    gradient: "to-[#ffffff] from-[#EBF2FF]", // index 7
    icon: PackageOpen,
    access: "material-stock.list",
  },
  {
    label: "Raw Materials",
    href: "/make-product/raw-materials",
    gradient: "to-[#ffffff] from-[#FFF6EB]", // index 6
    icon: Box,
    access: "raw-material.list",
  },

  {
    label: "Make Invoice",
    href: "/invoice",
    gradient: "to-[#ffffff] from-[#EBF2FF]", // index 9
    icon: Receipt,
    access: "order.create",
  },
  {
    label: "Make Product",
    href: "/make-product/finished-product",
    gradient: "to-[#ffffff] from-[#FFF6EB]", // index 8
    icon: Hammer,
    access: "product-manufacture.list",
  },

  {
    label: "Staffs",
    href: "/human-resource/staffs",
    gradient: "to-[#ffffff] from-[#EBF2FF]", // index 11
    icon: UserCog,
    access: "user.list",
  },
  {
    label: "Settings",
    href: "/settings/shop-settings",
    gradient: "to-[#ffffff] from-[#FFF6EB]", // index 10
    icon: Settings,
    access: "settings.list",
  },
];
const colorStyles = [
  {
    card: "bg-[#FFFDFA]",
    iconBg: "bg-[#FCEFD2]",
    icon: "text-[#FEC53D]",
  }, // Yellow
  {
    card: "bg-[#FAFAFF]",
    iconBg: "bg-[#DBDEFF]",
    icon: "text-[#8280FF]",
  }, // Purple
  {
    card: "bg-[#FBFEFD]",
    iconBg: "bg-[#C9EDE8]",
    icon: "text-[#4AD991]",
  }, // Green
  {
    card: "bg-[#FFFCFA]",
    iconBg: "bg-[#FFD7C3]",
    icon: "text-[#FF9871]",
  }, // Salmon
  {
    card: "bg-[#FEFBFD]",
    iconBg: "bg-[#F7E4EE]",
    icon: "text-[#FC4B80]",
  }, // Pink
  {
    card: "bg-[#FBFEFE]",
    iconBg: "bg-[#DDF3F5]",
    icon: "text-[#1FC4BB]",
  }, // Java Beach
];

type AdminStatsKeys = keyof AdminStats;
type SalesStatsKeys = keyof SalesStats;

const STAT_ICON_MAP: Record<string, React.ComponentType<any>> = {
  // AdminStats
  total_sales_count: ShoppingCart,
  total_sales_product: Package,
  total_sales_amount: DollarSign,
  total_due_amount: Wallet,
  total_company_expense: Building2,
  total_sale_profit: TrendingUp,
  gross_profit: PiggyBank,
  fixed_investment: Database,
  total_product_sale: Layers,
  product_investment: Box,
  net_investment: Wallet,

  // SalesStats
  total_draft_order: FileText,
  total_draft_product: Package,
  total_draft_amount: DollarSign,
  total_invoice: FileText,
  total_invoice_amount: DollarSign,
  total_invoice_due: Wallet,
  total_invoice_refund: RotateCcw,
  total_sold_product: Layers,
  total_due_count: AlertTriangle,
};

function getStatIcon(key: AdminStatsKeys | SalesStatsKeys): React.ReactNode {
  const IconComponent = STAT_ICON_MAP[key];

  if (!IconComponent) {
    console.warn(`No icon found for key: ${key}, using fallback`);
    return <Database className="w-6 h-6" />;
  }

  return <IconComponent className="w-6 h-6" />;
}

export default function DashboardA() {
  const { user, token } = useSelector((s: RootState) => s.user);
  const { checkAccess } = useCheckPermission();
  const checkUserType = (userType: string[]) => {
    return user && userType.includes(user?.user_type);
  };
  const dahboardAccess = user?.roles[0].name === "CHIEF OPERATION OFFICER";
  // 2. Fix State Declarations: Initialize as null or object, NOT array
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [salesStats, setSalesStats] = useState<SalesStats | null>(null);
  const [salesInvoiceList, setSalesInvoiceList] = useState<OrderItem[]>([]);
  const [salesOrderList, setSalesOrderList] = useState<OrderItem[]>([]);
  const [statLoading, setStatLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!checkUserType(["sales", "admin"]) && !dahboardAccess) {
        setStatLoading(false);
        return;
      }
      try {
        const response = await fetch(DASHBOARD_SALES_API, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();

        if (data.success) {
          if (user?.user_type === "sales" && !dahboardAccess) {
            const { invoice_list, draft_order_list, ...rest } = data.data;
            setSalesStats(rest); // data.data is an Object
            setSalesInvoiceList(invoice_list);
            setSalesOrderList(draft_order_list);
          } else if (user?.user_type === "admin" || dahboardAccess) {
            // Explicitly map all fields from API response to ensure proper types
            const apiData = data.data;
            const normalizedData: AdminStats = {
              total_sales_count: Number(apiData.total_sales_count) || 0,
              total_sales_product: Number(apiData.total_sales_product) || 0,
              total_sales_amount: Number(apiData.total_sales_amount) || 0,
              total_due_amount: Number(apiData.total_due_amount) || 0,
              // total_company_expense: typeof apiData.total_company_expense === 'string'
              //   ? parseFloat(apiData.total_company_expense)
              //   : Number(apiData.total_company_expense) || 0,
              // total_sale_profit: Number(apiData.total_sale_profit) || 0,
              // gross_profit: Number(apiData.gross_profit) || 0,
              fixed_investment: Number(apiData.fixed_investment) || 0,
              // total_product_sale: Number(apiData.total_product_sale) || 0,
              // product_investment: Number(apiData.product_investment) || 0,
              total_investment: Number(apiData.net_investment) || 0,
            };
            setAdminStats(normalizedData);
          }
        }
      } catch (error) {
        console.log(error);
      } finally {
        setStatLoading(false);
      }
    })();
  }, [user, token]);

  // Helper function to format keys to titles (remove _, capitalize)
  const formatStatTitle = (key: string) => {
    return key
      .replace("draft", "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // Optional: Helper to pick an icon based on key (basic example)
  const getIconForKey = (key: string) => {
    if (
      key.includes("amount") ||
      key.includes("profit") ||
      key.includes("expense")
    )
      return <DollarSign className="w-5 h-5 text-orange-600" />;
    if (key.includes("count") || key.includes("product"))
      return <LayoutDashboard className="w-5 h-5 text-blue-600" />;
    if (key.includes("refund"))
      return <AlertCircle className="w-5 h-5 text-red-600" />;
    return <TrendingUp className="w-5 h-5 text-green-600" />;
  };

  // Format date function
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };
  return (
    <div className="p-4 sm:p-6 lg:p-8 lg:pb-10  rounded-2xl space-y-6">
      <div>
        <h1 className="text-4xl sm:text-3xl font-bold text-gray-600">
          Dashboard Overview
        </h1>
        <p className="text-gray-600 mt-1">
          Monitor your business performance and key metrics
        </p>
      </div>

      {/* Sales vs Admin view */}
      {checkUserType(["sales", "staff"]) && !dahboardAccess && (
        <>
          <SalesDashboard
            user={user}
            salesStats={salesStats}
            salesInvoiceList={salesInvoiceList}
            salesOrderList={salesOrderList}
            statLoading={statLoading}
          />
        </>
      )}

      {(checkUserType(["admin"]) || dahboardAccess) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {defaultItems.map((item, index) => {
            if (!checkAccess(item.access)) return null;

            const Icon = item.icon!;

            const styleIndex =
              index < 6
                ? index // first 6 → 0-5
                : 5 - (index - 6); // next 6 → 5-0

            const style = colorStyles[styleIndex];

            return (
              <Link
                key={item.label}
                href={item.href ?? "#"}
                style={{
                  boxShadow: "7px 7px 10px 0 rgba(0, 0, 0, 0.05)",
                }}
                className={`rounded-xl border border-[#f1f1f1] ${style.card}  transition  hover:text-white hover:${style.iconBg}`}
              >
                <div className="flex flex-col items-center justify-center h-28 gap-2">
                  <div
                    className={`flex items-center justify-center w-11 h-11 rounded-[8px] ${style.iconBg}`}
                  >
                    <Icon className={`w-6 h-6 ${style.icon}`} />
                  </div>

                  <span className="text-sm font-medium text-gray-800 text-center">
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* 3. Updated Stat Cards Rendering (admin only here) */}
      {(checkUserType(["admin"]) || dahboardAccess) && (
        <>
          {statLoading ? (
            <div className="flex items-center justify-center min-h-[200px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading statistics...</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {adminStats &&
                Object.entries(adminStats).map(([key, value]) => {
                  const icon = getStatIcon(
                    key as AdminStatsKeys | SalesStatsKeys,
                  );
                  return (
                    <StatCard
                      key={key}
                      icon={icon}
                      title={formatStatTitle(key)}
                      quantity={value}
                      href={
                        key === "total_due_amount"
                          ? "/invoice/list?status=partial"
                          : key === "total_paid_amount"
                            ? "/invoice/list?status=paid"
                            : "/"
                      }
                    />
                  );
                })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
