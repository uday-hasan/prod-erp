"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CustomerSalesReport from "@/components/report/CustomerSalesReport";

const CustomerDetailsReport = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id: customerId } = React.use(params);
  const router = useRouter();

  return (
    <div>
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 mb-4 px-4 py-2 text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-all font-medium"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      {/* Sales Report Container with Customer Filter */}
      <CustomerSalesReport
        title="Customer Sales Report"
        customerId={customerId}
      />
    </div>
  );
};

export default CustomerDetailsReport;
