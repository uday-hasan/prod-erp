import ViewProduct from "@/components/inventory/warehouse/ViewProduct";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const id = (await params).id;
  return (
    <div>
      <ViewProduct id={id} />
    </div>
  );
};

export default page;
