// "use client";

// import React from "react";
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
// import { Label } from "@/components/ui/label";

// interface Option {
//   label: string;
//   value: string;
// }

// interface CustomRadioProps {
//   options: Option[];
//   value: string;
//   onChange: (value: string) => void;
//   name?: string;
//   orientation?: "horizontal" | "vertical";
// }

// const CustomRadio: React.FC<CustomRadioProps> = ({
//   options,
//   value,
//   onChange,
//   name,
//   orientation = "horizontal",
// }) => {
//   return (
//     <RadioGroup
//       value={value}
//       onValueChange={onChange}
//       className={
//         orientation === "horizontal"
//           ? "flex gap-6 flex-wrap"
//           : "flex flex-col gap-3"
//       }
//     >
//       {options.map((opt) => (
//         <div key={opt.value} className="flex items-center space-x-2">
//           <RadioGroupItem value={opt.value} id={`${name}-${opt.value}`} />
//           <Label htmlFor={`${name}-${opt.value}`} className="cursor-pointer">
//             {opt.label}
//           </Label>
//         </div>
//       ))}
//     </RadioGroup>
//   );
// };

// export default CustomRadio;

"use client";

import React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface Option {
  label: string;
  value: string;
}

interface CustomRadioProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  name?: string;
  orientation?: "horizontal" | "vertical";
}

const CustomRadio: React.FC<CustomRadioProps> = ({
  options,
  value,
  onChange,
  name,
  orientation = "horizontal",
}) => {
  return (
    <RadioGroup
      value={value}
      onValueChange={onChange}
      className={
        orientation === "horizontal"
          ? "flex gap-6 flex-wrap"
          : "flex flex-col gap-3"
      }
    >
      {options.map((opt) => {
        const isSelected = value === opt.value;

        return (
          <div
            key={opt.value}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <RadioGroupItem
              value={opt.value}
              id={`${name}-${opt.value}`}
              className={`
                w-5 h-5 rounded-full transition-all duration-200 border-2 
                ${isSelected
                  ? "border-orange-600 ring-0 ring-orange-200"
                  : "border-orange-300 hover:border-orange-400"
                }
                bg-transparent 
                focus:outline-none focus:ring-0 focus:ring-orange-300
              `}
            />

            <Label
              htmlFor={`${name}-${opt.value}`}
              className={`
                text-sm font-medium cursor-pointer transition
                ${isSelected ? "text-orange-700" : "text-orange-900 group-hover:text-orange-700"}
              `}
            >
              {opt.label}
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
};

export default CustomRadio;

