import ViewCustomer from "@/components/contacts/ViewCustomer";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: number }> }) => {
  const { id } = await params;
  return (
    <div>
      <ViewCustomer id={id} />
    </div>
  );
};

export default page;
