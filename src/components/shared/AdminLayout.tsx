// "use client";

// import React, { useState, createContext, useContext, useEffect } from "react";
// import Sidebar from "./Sidebar";
// import Header from "./Header";
// import { useDispatch, useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { useRouter } from "next/navigation";
// import { ME_API } from "@/api/api";
// import { clearUser, setUser } from "@/redux/features/user/userSlice";

// const SidebarContext = createContext<{
//   isCollapsed: boolean;
//   setIsCollapsed: (collapsed: boolean) => void;
// }>({
//   isCollapsed: false,
//   setIsCollapsed: () => {},
// });

// export const useSidebar = () => useContext(SidebarContext);

// const AdminLayout = ({ children }: { children: React.ReactNode }) => {
//   const dispatch = useDispatch();
//   const router = useRouter();
//   const token = useSelector((state: RootState) => state.user.token);

//   const [isCollapsed, setIsCollapsedState] = useState(false);
//   const [loading, setLoading] = useState(true);

//   // restore sidebar state
//   useEffect(() => {
//     const saved = localStorage.getItem("isCollapsed");
//     if (saved !== null) {
//       setIsCollapsedState(saved === "true");
//     }
//   }, []);

//   const setIsCollapsed = (collapsed: boolean) => {
//     setIsCollapsedState(collapsed);
//     if (typeof window !== "undefined") {
//       localStorage.setItem("isCollapsed", String(collapsed));
//     }
//   };

//   // 🔑 Protected route check
//   useEffect(() => {
//     const verifyUser = async () => {
//       if (!token) {
//         router.push("/login");
//         return;
//       }
//       try {
//         const res = await fetch(ME_API, {
//           method: "GET",
//           headers: {
//             "content-type": "application/json",
//             Accept: "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         }); // 👈 pass token
//         if (!res.ok) {
//           dispatch(clearUser());
//           router.push("/login");
//         }
//         const result = await res.json();
//         if (result.success) {
//           dispatch(
//             setUser({ user: result.data, token, roles: result.data.roles })
//           ); // refresh user in redux
//           setLoading(false);
//         } else {
//           dispatch(clearUser());
//           router.push("/login");
//         }
//       } catch (err) {
//         console.error("Auth check failed:", err);
//         dispatch(clearUser());
//         router.push("/login");
//       }
//     };

//     verifyUser();
//   }, [token, dispatch, router]);

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-white">
//         <div className="text-center">
//           <div className="relative inline-flex items-center justify-center mb-6">
//             {/* Outer ring */}
//             <div className="absolute w-20 h-20 border-4 border-orange-100 rounded-full"></div>
//             {/* Spinning ring */}
//             <div className="absolute w-20 h-20 border-4 border-transparent border-t-orange-500 border-r-orange-500 rounded-full animate-spin"></div>
//             {/* Inner dot */}
//             <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
//           </div>
//           <div className="space-y-2">
//             <p className="text-orange-600 font-medium text-base mt-4">
//               Loading your dashboard
//             </p>
//             <div className="flex items-center justify-center gap-1">
//               <div
//                 className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
//                 style={{ animationDelay: "0ms" }}
//               ></div>
//               <div
//                 className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
//                 style={{ animationDelay: "150ms" }}
//               ></div>
//               <div
//                 className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
//                 style={{ animationDelay: "300ms" }}
//               ></div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <SidebarContext.Provider value={{ isCollapsed, setIsCollapsed }}>
//       <div className="min-h-screen bg-gray-50/50">
//         <div className="fixed left-0 top-0 h-full z-40 shadow-lg">
//           <Sidebar />
//         </div>
//         <div
//           className={`transition-all duration-300 ${
//             isCollapsed ? "lg:ml-16" : "lg:ml-64"
//           }`}
//         >
//           <Header />
//           <main className="p-3 lg:p-6 min-h-screen">{children}</main>
//         </div>
//       </div>
//     </SidebarContext.Provider>
//   );
// };

// export default AdminLayout;

"use client";

import React, { useState, createContext, useContext, useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { useRouter, usePathname } from "next/navigation";
import { ME_API } from "@/api/api";
import { clearUser, setUser } from "@/redux/features/user/userSlice";

const SidebarContext = createContext<{
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}>({
  isCollapsed: false,
  setIsCollapsed: () => { },
});

export const useSidebar = () => useContext(SidebarContext);

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname(); // 👈 get current path
  const { token, user } = useSelector((state: RootState) => state.user);

  const [isCollapsed, setIsCollapsedState] = useState(false);
  const [loading, setLoading] = useState(true);

  // 🔹 Restore sidebar state or set collapsed if pathname is /invoice
  useEffect(() => {
    if (pathname === "/invoice") {
      setIsCollapsedState(true);
      return;
    }

    const saved = localStorage.getItem("isCollapsed");
    if (saved !== null) {
      setIsCollapsedState(saved === "true");
    }
  }, [pathname]);

  const setIsCollapsed = (collapsed: boolean) => {
    setIsCollapsedState(collapsed);
    if (typeof window !== "undefined") {
      localStorage.setItem("isCollapsed", String(collapsed));
    }
  };

  // 🔑 Protected route check
  useEffect(() => {
    const verifyUser = async () => {
      if (!token) {
        router.push("/login");
        return;
      }
      try {
        const res = await fetch(ME_API, {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) {
          dispatch(clearUser());
          router.push("/login");
        }
        const result = await res.json();
        if (result.success) {
          dispatch(
            setUser({ user: result.data, token, roles: result.data.roles })
          );
          setLoading(false);
        } else {
          dispatch(clearUser());
          router.push("/login");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        dispatch(clearUser());
        router.push("/login");
      }
    };

    verifyUser();
  }, [token, dispatch, router, pathname]);



  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F9FAFB]">
        <div className="text-center">
          <div className="relative inline-flex items-center justify-center mb-6">
            <div className="absolute w-20 h-20 border-4 border-orange-100 rounded-full"></div>
            <div className="absolute w-20 h-20 border-4 border-transparent border-t-orange-500 border-r-orange-500 rounded-full animate-spin"></div>
            <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
          </div>
          <div className="space-y-2">
            <p className="text-orange-600 font-medium text-base mt-4">
              Loading your dashboard
            </p>
            <div className="flex items-center justify-center gap-1">
              <div
                className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              ></div>
              <div
                className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              ></div>
              <div
                className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isShowSidebar = ["admin", "staff"].includes(user?.user_type!);

  return (
    <SidebarContext.Provider value={{ isCollapsed, setIsCollapsed }}>
      <div className="min-h-screen bg-gray-50/50">
        <div className="fixed left-0 top-0 h-full z-40 shadow-lg">
          <Sidebar />
        </div>
        <div
          className={`transition-all duration-300 ${isCollapsed ? isShowSidebar ? "lg:ml-16" : "lg:ml-0" : isShowSidebar ? "lg:ml-64" : "lg:ml-0"
            }`}
        >
          <Header />
          <main className="p-3 lg:p-6 min-h-screen bg-[#FBFAF9]">{children}</main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
};

export default AdminLayout;
