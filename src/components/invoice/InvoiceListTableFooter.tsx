import { OrderInterface } from "@/hooks/orders/useOrders";
import { formatCurrency } from "@/lib/fotmatCurrency";

const InvoiceListTableFooter = ({ data }: { data: OrderInterface[] }) => {
  const filteredData = data?.filter(
    (item) => !["canceled", "returned"].includes(item?.status?.toLowerCase())
  );
  const canceledData = data?.filter((item) =>
    ["canceled", "returned"].includes(item?.status?.toLowerCase())
  );
  const tableFooter = (
    <tfoot className="bg-orange-600 text-white">
      <tr>
        <td className="px-6 py-4 text-sm font-semibold uppercase" colSpan={2}>
          Summary Totals
        </td>
        <td className="px-6 py-4">
          <div className=" flex flex-col items-end">
            <span className="text-base font-bold">Grand Total</span>
            <span className="text-base font-bold">
              {formatCurrency(
                filteredData?.reduce((acc, o) => acc + o.grand_total, 0) || 0
              )}
            </span>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className=" flex flex-col items-end ">
            <span className="text-base font-bold">Due Amount</span>
            <span className="text-base font-bold">
              {formatCurrency(
                filteredData?.reduce((acc, o) => acc + o.due_amount, 0) || 0
              )}
            </span>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className=" flex flex-col items-end text-gray-100">
            <span className="text-base font-bold">Canceled</span>
            <span className="text-base font-bold">
              {formatCurrency(
                canceledData?.reduce((acc, o) => acc + o.grand_total, 0) || 0
              )}
            </span>
          </div>
        </td>
        <td colSpan={2} />
      </tr>
    </tfoot>
  );

  return tableFooter;
};

export default InvoiceListTableFooter;
