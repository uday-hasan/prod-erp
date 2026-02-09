// "use client";
// import { Dispatch, SetStateAction, useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Loader2 } from "lucide-react";
// import { SALARY_API } from "@/api/api";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/rootReducer";
// import { toast } from "sonner";

// interface MonthSelectModal {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSuccess?: () => void;
//   selectedMonth: string;
//   setSelectedMonth: Dispatch<SetStateAction<string>>;
// }

// export const MONTHS = [
//   { name: "January", value: 1 },
//   { name: "February", value: 2 },
//   { name: "March", value: 3 },
//   { name: "April", value: 4 },
//   { name: "May", value: 5 },
//   { name: "June", value: 6 },
//   { name: "July", value: 7 },
//   { name: "August", value: 8 },
//   { name: "September", value: 9 },
//   { name: "October", value: 10 },
//   { name: "November", value: 11 },
//   { name: "December", value: 12 },
// ];

// const MonthSelectModal = ({
//   open,
//   onOpenChange,
//   onSuccess,
//   selectedMonth,
//   setSelectedMonth,
// }: MonthSelectModal) => {
//   const { token } = useSelector((state: RootState) => state.user);
//   const [loading, setLoading] = useState(false);

//   const currentYear = new Date().getFullYear();

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="sm:max-w-[500px]">
//         <DialogHeader>
//           <DialogTitle className="text-2xl font-bold text-gray-900">
//             Generate Salary
//           </DialogTitle>
//           <DialogDescription className="text-gray-600 mt-2">
//             Select a month to generate salaries for {currentYear}
//           </DialogDescription>
//         </DialogHeader>

//         <div className="py-4">
//           <div className="grid grid-cols-3 gap-3">
//             {MONTHS.map((month) => (
//               <button
//                 key={month.value}
//                 type="button"
//                 onClick={() =>
//                   setSelectedMonth(`${new Date().getFullYear()}-${month.value}`)
//                 }
//                 disabled={loading}
//                 className={`
//                   px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all
//                   ${
//                     selectedMonth.split("-")[1] === month.value.toString()
//                       ? "border-orange-500 bg-orange-50 text-orange-700"
//                       : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50"
//                   }
//                   disabled:opacity-50 disabled:cursor-not-allowed
//                 `}
//               >
//                 {month.name}
//               </button>
//             ))}
//           </div>
//         </div>

//         <DialogFooter className="flex gap-2">
//           <Button
//             type="button"
//             variant="outline"
//             onClick={() => {
//               onOpenChange(false);
//             }}
//             disabled={loading}
//           >
//             Cancel
//           </Button>
//           <Button type="button" variant="primary" disabled={!selectedMonth}>
//             Select
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default MonthSelectModal;

"use client";

import { Dispatch, SetStateAction, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface MonthSelectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  selectedMonth: string;
  setSelectedMonth: Dispatch<SetStateAction<string>>;
}

export const MONTHS = [
  { name: "January", value: 1 },
  { name: "February", value: 2 },
  { name: "March", value: 3 },
  { name: "April", value: 4 },
  { name: "May", value: 5 },
  { name: "June", value: 6 },
  { name: "July", value: 7 },
  { name: "August", value: 8 },
  { name: "September", value: 9 },
  { name: "October", value: 10 },
  { name: "November", value: 11 },
  { name: "December", value: 12 },
];

const MonthSelectModal = ({
  open,
  onOpenChange,
  onSuccess,
  selectedMonth,
  setSelectedMonth,
}: MonthSelectModalProps) => {
  const [loading] = useState(false);
  const currentYear = new Date().getFullYear();

  // Extract selected month number safely
  const selectedMonthNumber = selectedMonth
    ? Number(selectedMonth.split("-")[1])
    : null;

  const handleMonthClick = (value: number) => {
    const year = new Date().getFullYear();
    const mm = String(value).padStart(2, "0");

    // Store as YYYY-MM-01
    setSelectedMonth(`${year}-${mm}-01`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Generate Salary
          </DialogTitle>
          <DialogDescription className="text-gray-600 mt-2">
            Select a month to generate salaries for {currentYear}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="grid grid-cols-3 gap-3">
            {MONTHS.map((month) => (
              <button
                key={month.value}
                type="button"
                onClick={() => handleMonthClick(month.value)}
                disabled={loading}
                className={`
                  px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all
                  ${
                    selectedMonthNumber === month.value
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50"
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                {month.name}
              </button>
            ))}
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            disabled={!selectedMonth}
            onClick={() => {
              onOpenChange(false);
              onSuccess && onSuccess();
            }}
          >
            Select
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MonthSelectModal;
