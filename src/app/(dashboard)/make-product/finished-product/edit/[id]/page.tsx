import EditFinishedProduct from "@/components/make-product/finished-product/EditFinishedProduct";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const { id } = await params;
  return (
    <div>
      <EditFinishedProduct id={id} />
    </div>
  );
};

export default page;
