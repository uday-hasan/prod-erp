import React, { Dispatch, SetStateAction } from "react";
import CustomInput from "../shared/custom/CustomInput";
import { useRouter } from "next/navigation";
import DateFilter from "../shared/custom/DateFilter";
import { Printer } from "lucide-react";

const InvoiceListFilters = ({
  orderList,
  filters,
  setFilters,
  data,
  setOpenPrintModal,
}: {
  orderList: boolean;
  filters: any;
  setFilters: any;
  data: any;
  setOpenPrintModal: Dispatch<SetStateAction<boolean>>;
}) => {
  const router = useRouter();
  return orderList ? (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 flex-1">
          <div className="flex-1 min-w-[180px] flex items-end gap-2">
            <div className="relative">
              <CustomInput
                type="text"
                placeholder="Search by order number..."
                value={filters.order_number}
                onChange={(e) =>
                  setFilters((prev: any) => ({
                    ...prev,
                    order_number: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Payment
              </label>
              <select
                value={filters.payment_status}
                onChange={(e) => {
                  let value = e.target.value.trim().toLowerCase();

                  setFilters((prev: any) => ({
                    ...prev,
                    payment_status: value,
                  }));

                  const pathname = window.location.pathname;
                  const urlParams = new URLSearchParams(window.location.search);

                  if (value === "all" || value === "") {
                    urlParams.delete("status");
                  } else {
                    urlParams.set("status", value);
                  }

                  const query = urlParams.toString();
                  router.push(`${pathname}${query ? `?${query}` : ""} `, {
                    scroll: false,
                  });
                }}
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Status
              </label>
              <select
                onChange={(e) =>
                  setFilters((prev: any) => ({
                    ...prev,
                    status: e.target.value,
                  }))
                }
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="delivered">Delivered</option>
                <option value="returned">Returned</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <DateFilter
              filters={filters}
              setFilters={setFilters}
              mode="from-to"
              showAll={true}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setOpenPrintModal(true)}
            disabled={!data || data.length === 0}
            className="px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium text-sm transition-colors flex items-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </div>
    </div>
  ) : null;
};

export default InvoiceListFilters;
