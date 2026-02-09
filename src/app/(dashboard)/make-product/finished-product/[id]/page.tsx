import ViewFinishedProduct from "@/components/make-product/finished-product/ViewFinishedProduct";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const { id } = await params;
  if (!id) {
    return <div>No product found</div>;
  }
  return (
    <div>
      <ViewFinishedProduct id={id} />
    </div>
  );
};

export default page;
