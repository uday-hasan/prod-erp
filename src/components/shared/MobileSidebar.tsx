// // MobileSidebar.tsx
// "use client";
// import React, { Dispatch, SetStateAction, useState } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { ChevronDown } from "lucide-react";

// export interface SidebarItem {
//   title: string;
//   href: string;
//   icon: React.ComponentType<any>;
//   subdetails?: string;
//   children?: SidebarItem[];
// }

// interface SidebarMenuProps {
//   items: SidebarItem[];
//   collapsed?: boolean;
//   onItemClick?: () => void;
//   setOpen: Dispatch<SetStateAction<boolean>>;
//   handleLogout: () => Promise<void>;
//   loading: boolean;
// }

// export const MobileSidebar: React.FC<SidebarMenuProps> = ({
//   items,
//   collapsed = false,
//   onItemClick,
//   setOpen,
//   handleLogout,
//   loading,
// }) => {
//   const [expandedItems, setExpandedItems] = useState<string[]>([]);
//   const pathname = usePathname();

//   const toggleExpanded = (href: string) => {
//     setExpandedItems((prev) =>
//       prev.includes(href) ? prev.filter((i) => i !== href) : [...prev, href]
//     );
//   };

//   const isActive = (href: string) => pathname === href;

//   const renderItem = (item: SidebarItem, level = 0) => {
//     const hasChildren = item.children && item.children.length > 0;
//     const isExpanded = expandedItems.includes(item.href);
//     const active = isActive(item.href);

//     return (
//       <div key={item.href}>
//         {hasChildren ? (
//           <div
//             className={`group relative flex items-center justify-between px-3 py-2.5 mx-2 rounded-xl cursor-pointer  ${
//               active
//                 ? "bg-orange-600 text-white shadow-lg shadow-orange-500/25"
//                 : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
//             } ${level > 0 ? "ml-6" : ""}`}
//             onClick={() => toggleExpanded(item.href)}
//           >
//             <div className="flex items-center gap-3 flex-1 min-w-0 font-bold">
//               <div
//                 className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
//                   active ? "text-white" : "text-orange-500"
//                 }`}
//               >
//                 <item.icon size={28} />
//               </div>
//               {!collapsed && <span>{item.title}</span>}
//             </div>
//             {!collapsed && (
//               <div
//                 className={`${
//                   isExpanded ? "rotate-180" : ""
//                 } transition-transform`}
//               >
//                 <ChevronDown size={16} />
//               </div>
//             )}
//           </div>
//         ) : (
//           <Link
//             href={item.href} // ✅ This is where href is actually used
//             className={`group flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl   ${
//               active
//                 ? "bg-orange-600 text-white shadow-lg shadow-orange-500/25"
//                 : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
//             } ${level > 0 ? "ml-6" : ""}`}
//             onClick={() => setOpen(false)}
//           >
//             <div
//               className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
//                 active ? "text-white" : "text-orange-500"
//               }`}
//             >
//               <item.icon size={28} />
//             </div>
//             {!collapsed && <span>{item.title}</span>}
//           </Link>
//         )}

//         {hasChildren && isExpanded && !collapsed && (
//           <div className="mt-1 ml-4 space-y-1">
//             {item.children!.map((child) => renderItem(child, level + 1))}
//           </div>
//         )}
//       </div>
//     );
//   };

//   return <div className="flex flex-col">{items.map(renderItem)}</div>;
// };

"use client";
import React, { Dispatch, SetStateAction, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";

export interface SidebarItem {
  title: string;
  href: string;
  icon: React.ComponentType<any>;
  subdetails?: string;
  children?: SidebarItem[];
  accessKey?: string[];
}

interface SidebarMenuProps {
  items: SidebarItem[];
  collapsed?: boolean;
  onItemClick?: () => void;
  setOpen: Dispatch<SetStateAction<boolean>>;
  handleLogout: () => Promise<void>;
  loading: boolean;
}

export const MobileSidebar: React.FC<SidebarMenuProps> = ({
  items,
  collapsed = false,
  onItemClick,
  setOpen,
  handleLogout,
  loading,
}) => {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const pathname = usePathname();

  // =======================
  //    PERMISSION LOGIC
  // =======================
  const { roles } = useSelector((state: RootState) => state.user);
  const permissions = roles?.[0]?.permissions || [];

  const hasAccess = (keys?: string[]) => {
    if (!keys || keys.length === 0) return true;
    return keys.some((key) => permissions.some((perm) => perm.startsWith(key)));
  };
  // =======================

  const toggleExpanded = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((i) => i !== href) : [...prev, href]
    );
  };

  const isActive = (href: string) => pathname === href;

  const renderItem = (item: SidebarItem, level = 0) => {
    // ❌ skip items user has no permission for
    if (item.accessKey && !hasAccess(item.accessKey)) return null;

    // Filter child permissions
    const visibleChildren = item.children?.filter(
      (child) => !child.accessKey || hasAccess(child.accessKey)
    );

    const hasChildren = visibleChildren && visibleChildren.length > 0;
    const isExpanded = expandedItems.includes(item.href);
    const active = isActive(item.href);

    return (
      <div key={item.href}>
        {hasChildren ? (
          <div
            className={`group relative flex items-center justify-between px-3 py-2.5 mx-2 rounded-xl cursor-pointer ${
              active
                ? "bg-orange-600 text-white shadow-lg shadow-orange-500/25"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            } ${level > 0 ? "ml-6" : ""}`}
            onClick={() => toggleExpanded(item.href)}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0 font-bold">
              <div
                className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
                  active ? "text-white" : "text-orange-500"
                }`}
              >
                <item.icon size={28} />
              </div>
              {!collapsed && <span>{item.title}</span>}
            </div>

            {!collapsed && (
              <div
                className={`${
                  isExpanded ? "rotate-180" : ""
                } transition-transform`}
              >
                <ChevronDown size={16} />
              </div>
            )}
          </div>
        ) : (
          <Link
            href={item.href}
            className={`group flex items-center gap-3 px-3 py-2.5 mx-2 rounded-xl ${
              active
                ? "bg-orange-600 text-white shadow-lg shadow-orange-500/25"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            } ${level > 0 ? "ml-6" : ""}`}
            onClick={() => setOpen(false)}
          >
            <div
              className={`flex-shrink-0 w-7 h-7 flex items-center justify-center ${
                active ? "text-white" : "text-orange-500"
              }`}
            >
              <item.icon size={28} />
            </div>
            {!collapsed && <span>{item.title}</span>}
          </Link>
        )}

        {hasChildren && isExpanded && !collapsed && (
          <div className="mt-1 ml-4 space-y-1">
            {visibleChildren!.map((child) => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return <div className="flex flex-col">{items.map(renderItem)}</div>;
};
