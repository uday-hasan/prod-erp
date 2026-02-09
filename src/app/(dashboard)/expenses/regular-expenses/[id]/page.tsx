import ExpenseDetails from "@/components/expenses/single-regular-expense";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return (
    <div>
      <ExpenseDetails id={id} />
    </div>
  );
};

export default page;
