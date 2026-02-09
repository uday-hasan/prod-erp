"use client";
import React from "react";
import Link from "next/link";
import {
  Package,
  Warehouse,
  ShoppingCart,
  Truck,
  Users,
  FileText,
  Box,
  PackageOpen,
  Hammer,
  Receipt,
  Settings,
  UserCog,
} from "lucide-react";
import useCheckPermission from "@/hooks/useCheckPermission";

export interface CategoryItem {
  label: string;
  href?: string;
  gradient?: string;
  icon?: React.ComponentType<{ className?: string }>;
  access: string;
}

interface CategoriesGridProps {
  items?: CategoryItem[];
}

const defaultItems: CategoryItem[] = [
  {
    label: "Products",
    href: "/inventory/warehouse",
    gradient: "from-orange-500 to-red-500",
    icon: Package,
    access: "product.list",
  },
  {
    label: "Stock",
    href: "/inventory/stock",
    gradient: "from-amber-500 to-orange-500",
    icon: Warehouse,
    access: "stock.list",
  },
  {
    label: "Orders",
    href: "/draft",
    gradient: "from-orange-600 to-red-600",
    icon: ShoppingCart,
    access: "draft_order.list",
  },
  {
    label: "Suppliers",
    href: "/inventory/suppliers",
    gradient: "from-yellow-500 to-orange-500",
    icon: Truck,
    access: "supplier.list",
  },
  {
    label: "Customers",
    href: "/contacts/customers",
    gradient: "from-orange-400 to-amber-500",
    icon: Users,
    access: "customer.list",
  },
  {
    label: "Report",
    href: "/reports",
    gradient: "from-amber-600 to-orange-600",
    icon: FileText,
    access: "report_sale.view",
  },
  {
    label: "Raw Materials",
    href: "/make-product/raw-materials",
    gradient: "from-orange-500 to-yellow-500",
    icon: Box,
    access: "raw-material.list",
  },
  {
    label: "Raw Stock",
    href: "/make-product/stock",
    gradient: "from-red-500 to-orange-500",
    icon: PackageOpen,
    access: "material-stock.list",
  },
  {
    label: "Make Product",
    href: "/make-product/finished-product",
    gradient: "from-amber-500 to-red-500",
    icon: Hammer,
    access: "product-manufacture.list",
  },
  {
    label: "Make Invoice",
    href: "/invoice",
    gradient: "from-yellow-600 to-orange-600",
    icon: Receipt,
    access: "order.create",
  },
  {
    label: "Settings",
    href: "/settings/shop-settings",
    gradient: "from-orange-600 to-amber-600",
    icon: Settings,
    access: "settings.list",
  },
  {
    label: "Staffs",
    href: "/human-resource/staffs",
    gradient: "from-amber-400 to-orange-400",
    icon: UserCog,
    access: "user.list",
  },
];

const CategoriesGrid: React.FC<CategoriesGridProps> = ({
  items = defaultItems,
}) => {
  const { checkAccess } = useCheckPermission();
  return (
    <div className="rounded-3xl lg:border border-orange-100 lg:bg-white/70 lg:backdrop-blur-sm p-4 lg:p-8 lg:shadow-lg">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
          Categories
        </h3>
        <div className="h-1 w-16 rounded-full bg-gradient-to-r from-orange-400 to-amber-400"></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {items.map((item, index) => {
          const href = item.href ?? "#";
          const gradient = item.gradient ?? "from-orange-600 to-amber-600";
          if (!checkAccess(item.access)) return null;
          return (
            <Link
              key={item.label}
              href={href}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg ring-1 ring-black/5 transition-all duration-300 hover:shadow-xl hover:shadow-orange-200/50 hover:-translate-y-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 px-6 py-8`}
              style={{
                animationDelay: `${index * 50}ms`,
                animation: "fadeInUp 0.6s ease-out forwards",
              }}
            >
              {/* Glass morphism overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/20 via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Shine effect */}
              <div className="pointer-events-none absolute inset-0 opacity-30 bg-[radial-gradient(100%_100%_at_0%_0%,white,transparent)] group-hover:opacity-50 transition-opacity duration-300" />

              <div className="relative flex h-full w-full flex-col items-center justify-center gap-3">
                {item.icon && (
                  <item.icon className="w-8 h-8 drop-shadow-lg group-hover:scale-110 transition-transform duration-300" />
                )}
                <span className="text-center text-sm font-semibold tracking-wide drop-shadow-lg group-hover:scale-105 transition-transform duration-300">
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoriesGrid;
