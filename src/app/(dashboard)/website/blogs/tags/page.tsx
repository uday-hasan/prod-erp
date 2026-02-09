import BlogTags from "@/components/website/blogs/tags/BlogTags";
import React from "react";

const page = () => {
  return (
    <div className="space-y-4 mt-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Blog Tag Management
        </h1>
        <p className="text-sm text-gray-600">
          Organize and manage your blog tags efficiently.
        </p>
      </div>
      <BlogTags />
    </div>
  );
};

export default page;
