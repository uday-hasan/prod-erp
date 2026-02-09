// "use client";

// import React from "react";
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select";

// interface Item {
//     label: string;
//     value: string;
// }

// interface BasicSelectProps {
//     data: Item[];
//     value: string;
//     onChange: (value: string) => void;
//     placeholder?: string;
//     className?: string;
// }

// const CustomBasicSelect: React.FC<BasicSelectProps> = ({
//     data,
//     value,
//     onChange,
//     placeholder = "Select option",
//     className = "",
// }) => {
//     return (
//         <Select value={value} onValueChange={onChange}>
//             <SelectTrigger
//                 className={`w-full rounded-lg border-2 border-orange-300 hover:border-orange-400 bg-orange-50/30 text-orange-900 px-4 py-2 text-sm font-medium transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50 ${className}`}
//             >
//                 <SelectValue placeholder={placeholder} />
//             </SelectTrigger>

//             <SelectContent className="max-h-56 border-orange-200">
//                 {data.length > 0 ? (
//                     data.map((item) => (
//                         <SelectItem
//                             key={item.value}
//                             value={item.value}
//                             className="cursor-pointer text-orange-900 hover:bg-orange-100 focus:bg-orange-100"
//                         >
//                             {item.label}
//                         </SelectItem>
//                     ))
//                 ) : (
//                     <div className="px-3 py-2 text-sm text-gray-500">
//                         No options available
//                     </div>
//                 )}
//             </SelectContent>
//         </Select>
//     );
// };

// export default CustomBasicSelect;


"use client";

import React from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Item {
    label: string;
    value: string;
}

interface BasicSelectProps {
    label?: string;          // NEW
    required?: boolean;      // NEW
    error?: string;          // NEW
    data: Item[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;      // just like CustomInput
}

const CustomBasicSelect: React.FC<BasicSelectProps> = ({
    label = "",
    required = false,
    error = "",
    data,
    value,
    onChange,
    placeholder = "Select option",
    className = "",
    disabled = false,
}) => {
    return (
        <div className="w-full">
            {/* LABEL (same style as CustomInput) */}
            {label && (
                <label className="block text-sm font-medium text-orange-900 mb-2">
                    {label}
                    {required && <span className="text-orange-600 ml-1">*</span>}
                </label>
            )}

            {/* SELECT */}
            <Select value={value} onValueChange={onChange} disabled={disabled}>
                <SelectTrigger
                    className={`
            w-full rounded-lg border-2 px-4 py-2 text-sm transition-all
            bg-orange-50/30 text-orange-900
            border-orange-300 hover:border-orange-400
            focus:border-orange-500 focus:bg-white
            focus:outline-none focus:ring-4 focus:ring-orange-200/50
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? "border-red-400" : ""}
            ${className}
          `}
                >
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>

                <SelectContent className="max-h-56 border-orange-200">
                    {data.length > 0 ? (
                        data.map((item) => (
                            <SelectItem
                                key={item.value}
                                value={item.value}
                                className="cursor-pointer text-orange-900 hover:bg-orange-100 focus:bg-orange-100"
                            >
                                {item.label}
                            </SelectItem>
                        ))
                    ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">
                            No options available
                        </div>
                    )}
                </SelectContent>
            </Select>

            {/* ERROR MESSAGE (same as input) */}
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
    );
};

export default CustomBasicSelect;
