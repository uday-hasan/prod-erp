import BlogCategory from "@/components/website/blogs/category/BlogCategory";
import React from "react";

const page = () => {
  return (
    <div className="space-y-4 mt-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Blog Category Management
        </h1>
        <p className="text-sm text-gray-600">
          Organize and manage your blog categories efficiently.
        </p>
      </div>
      <BlogCategory />
    </div>
  );
};

export default page;
