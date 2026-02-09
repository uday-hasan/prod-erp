import ViewProductStock from "@/components/make-product/stock/ViewProductStock";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const { id } = await params;
  return (
    <div>
      <ViewProductStock id={id} />
    </div>
  );
};

export default page;
