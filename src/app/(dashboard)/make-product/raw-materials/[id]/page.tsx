import ViewRawMaterial from "@/components/make-product/raw-material/ViewRawMaterial";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const { id } = await params;
  return (
    <div>
      <ViewRawMaterial id={id} />
    </div>
  );
};

export default page;
