"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { access } from "fs";
import useCheckPermission from "@/hooks/useCheckPermission";

const BlogHeader = () => {
  const pathname = usePathname();
  const { checkAccess } = useCheckPermission();

  const tabs = [
    { title: "Blogs", href: "/website/blogs", access: "blog.list" },
    {
      title: "Category",
      href: "/website/blogs/category",
      access: "blog-category.list",
    },
    { title: "Tags", href: "/website/blogs/tags", access: "blog-tag.list" },
  ];

  return (
    <div className="bg-white">
      <div className="max-w-7xl">
        <nav className="flex gap-1">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href;
            if (checkAccess(tab.access)) {
              return (
                <Link key={tab.href} href={tab.href} className="relative group">
                  <div
                    className={`
                  px-4 py-5 font-medium text-base tracking-wide
                  transition-all duration-300
                  ${
                    isActive
                      ? "text-orange-600"
                      : "text-gray-500 hover:text-gray-900"
                  }
                `}
                  >
                    {tab.title}
                  </div>

                  {/* Bottom indicator */}
                  <div
                    className={`
                  absolute bottom-0 left-0 right-0 h-0.5
                  transition-all duration-300 ease-out
                  ${
                    isActive
                      ? "bg-orange-600 scale-x-100"
                      : "bg-orange-400 scale-x-0 group-hover:scale-x-100"
                  }
                `}
                  />
                </Link>
              );
            }
          })}
        </nav>
      </div>
    </div>
  );
};

export default BlogHeader;
