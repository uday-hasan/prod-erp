import BlogHeader from "@/components/website/blogs/BlogHeader";
import React, { ReactNode } from "react";

const BlogLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div>
      <BlogHeader />
      {children}
    </div>
  );
};

export default BlogLayout;
