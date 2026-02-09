"use client";
import React, { Dispatch, SetStateAction, useState } from "react";
import Link from "next/link";
import {
  User,
  Settings,
  LogOut,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
  ClipboardEdit,
} from "lucide-react";
import { useSidebar } from "./AdminLayout";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "../ui/button";
import { MobileSidebar } from "./MobileSidebar";
import { sidebarItems } from "./Sidebar";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { LOGOUT_API } from "@/api/api";
import { clearUser, setError, setUser } from "@/redux/features/user/userSlice";
import { redirect, useRouter } from "next/navigation";
import useCheckPermission from "@/hooks/useCheckPermission";
import { NotificationMenu } from "./NotificationMenu";
import { checkUserType } from "@/lib/utils";
import { UserMenu } from "./UserMenu";
const Header: React.FC = () => {
  const { checkAccess } = useCheckPermission();
  const { token, user } = useSelector((state: RootState) => state.user);
  const orderCreate = checkAccess("order.create");
  const draftCreate = checkAccess("draft_order.create");
  // const draftCreate =
  //   checkAccess("draft_order.create") &&
  //   user?.departments.find((item) => item.slug === "marketing_sales");
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [openMobileMenu, setOpenMobileMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();
  const handleLogout = async () => {
    setLoading(true);
    router.push("/login");
    try {
      const response = await fetch(LOGOUT_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      dispatch(clearUser());
      await response.json();
      dispatch(setError(""));
      // redirect("/login");
    } catch (error) {
      console.log(error);
      dispatch(clearUser());
      // redirect("/login");
    } finally {
      setLoading(false);
      dispatch(clearUser());
    }
  };
  const isShwoSidebar = ["admin", "staff"].includes(user?.user_type!);

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 px-6 py-4 sticky top-0 z-30 shadow-md">
      <div className="flex items-center justify-between">
        {/* Left side - Search */}
        <div className="flex items-center gap-4 flex-1">
          {/* Sidebar Toggle Button */}
          <div className="lg:hidden">
            <ModileSidebar
              open={openMobileMenu}
              setOpen={setOpenMobileMenu}
              handleLogout={handleLogout}
              loading={loading}
            />
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors  ${isShwoSidebar ? "hidden lg:block" : "hidden"}`}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
          {
            user?.user_type === "admin" && <Link href="/" className="text-lg font-semibold text-orange-500">{user?.user_type === "admin" ? "Admin" : `${user?.name ?? "Employee"}`} Dashboard</Link>

          }
          {user?.user_type !== "admin" && <Link
            href="/"
            className="inline-flex items-center relative pl-8 pr-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold text-lg rounded-r-lg shadow-lg hover:shadow-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 group"
            style={{
              clipPath: 'polygon(20px 0, 100% 0, 100% 100%, 20px 100%, 0 50%)'
            }}
          >
            <span className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-orange-600 to-orange-500 transition-all duration-300 group-hover:w-8"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 50%)'
              }}
            ></span>
            {user?.name} Dashboard
          </Link>}
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <NotificationMenu />

          {orderCreate && (
            <button
              onClick={() => router.push("/invoice")}
              className="w-fit bg-orange-500 disabled:opacity-50 text-white text-sm px-4 py-3 rounded-[8px] font-semibold flex justify-center gap-2 transition-colors cursor-pointer items-center"
            >
              <SquarePen size={18} />
              Go to Invoice
            </button>
          )}
          {draftCreate && checkUserType(user, ["admin", "sales"]) && (
            <button
              onClick={() => router.push("/draft/make")}
              className="w-fit bg-[#1288F7] disabled:opacity-50 text-white text-sm px-4 py-3 rounded-[8px] font-semibold flex justify-center gap-2 transition-colors cursor-pointer items-center"
            >
              <ClipboardEdit size={18} />
              Make Order
            </button>
          )}

          {/* User Menu */}
          <UserMenu handleLogout={handleLogout} loading={loading} />
          {/* <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-sm">
                {user?.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={user?.name}
                    className="w-8 h-8 object-cover"
                  />
                ) : (
                  <User size={16} className="text-white" />
                )}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <ChevronDown size={16} className="text-gray-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                <Link
                  href="/profile"
                  className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors"
                  onClick={() => setShowUserMenu(false)}
                >
                  <User size={16} />
                  <span className="text-sm">Profile</span>
                </Link>

                <hr className="my-2 border-gray-100" />

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                >
                  <LogOut size={16} />
                  <span className="text-sm">
                    {loading ? "Logging Out ..." : "Logout"}
                  </span>
                </button>
              </div>
            )}
          </div> */}
        </div>
      </div>
    </header>
  );
};

export default Header;

const ModileSidebar = ({
  open,
  setOpen,
  handleLogout,
  loading,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  handleLogout: () => Promise<void>;
  loading: boolean;
}) => {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline">
          <PanelLeftOpen size={18} />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0 bg-white">
        <div className="p-4 border-b border-gray-100">
          <SheetTitle className="text-lg font-semibold text-gray-900">
            Navigation
          </SheetTitle>
        </div>

        <div className="overflow-auto flex-1">
          <MobileSidebar
            items={sidebarItems}
            collapsed={false}
            setOpen={setOpen}
            handleLogout={handleLogout}
            loading={loading}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
};
