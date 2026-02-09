// import React from "react";

// interface DynamicPaginationProps {
//   totalPages: number;
//   totalData?: number;
//   page: number;
//   setPage: (page: number) => void;
// }

// const CustomPagination: React.FC<DynamicPaginationProps> = ({
//   totalPages,
//   totalData = 0,
//   page,
//   setPage,
// }) => {
//   // if (totalData <= 20) {
//   //   return null;
//   // }
//   return (
//     <div className="mt-8 flex flex-col md:flex-row gap-4 items-center justify-between">
//       {/* Page info */}
//       <div className="flex items-center space-x-2">
//         <span className="text-sm font-medium text-orange-800">
//           Showing page {page} of {totalPages}
//         </span>
//         <div className="hidden sm:block">
//           <span className="text-sm text-orange-600">
//             ({totalData} total records)
//           </span>
//         </div>
//       </div>

//       {/* Pagination buttons */}
//       <div className="flex items-center space-x-2">
//         <div className="flex space-x-1">
//           {(() => {
//             const pages: (number | string)[] = [];
//             const maxVisible = 5;

//             // Left ellipsis
//             if (page > 3) {
//               pages.push(1, "...");
//             }

//             const start = Math.max(1, page - 2);
//             const end = Math.min(totalPages, page + 2);

//             for (let i = start; i <= end; i++) {
//               pages.push(i);
//             }

//             // Right ellipsis
//             if (end < totalPages) {
//               pages.push("...", totalPages);
//             }

//             return pages.map((p, i) =>
//               p === "..." ? (
//                 <span
//                   key={`ellipsis-${i}`}
//                   className="px-3 py-2 text-orange-600 font-bold"
//                 >
//                   …
//                 </span>
//               ) : (
//                 <button
//                   key={p}
//                   onClick={() => setPage(p as number)}
//                   className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${p === page
//                       ? "bg-orange-500 text-white shadow-xl scale-105"
//                       : "bg-white text-orange-600 shadow-lg border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 hover:scale-105"
//                     }`}
//                 >
//                   {p}
//                 </button>
//               )
//             );
//           })()}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CustomPagination;


import React from "react";

interface DynamicPaginationProps {
  totalPages: number;
  totalData?: number;
  page: number;
  setPage: (page: number) => void;
}

const CustomPagination: React.FC<DynamicPaginationProps> = ({
  totalPages,
  totalData = 0,
  page,
  setPage,
}) => {
  // if (totalData <= 20) {
  //   return null;
  // }

  const handlePrevious = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  const handleNext = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };
  return (
    <div className="mt-8 flex flex-col md:flex-row gap-4 items-center justify-between py-4 px-2">
      {/* Page info */}
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-600">
          Page <span className="font-semibold text-gray-900">{page}</span> of{" "}
          <span className="font-semibold text-gray-900">{totalPages}</span>
        </span>
        <div className="hidden sm:block">
          <span className="text-sm text-gray-500">
            • {totalData} records
          </span>
        </div>
      </div>

      {/* Pagination buttons */}
      <div className="flex items-center gap-1">
        {/* Previous button */}
        <button
          onClick={handlePrevious}
          disabled={page === 1}
          className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md border transition-colors ${page === 1
            ? "bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed"
            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400"
            }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Previous
        </button>

        {/* Page numbers */}
        <div className="flex items-center gap-1 mx-1">
          {(() => {
            const pages: (number | string)[] = [];

            // Left ellipsis
            if (page > 3) {
              pages.push(1, "...");
            }

            const start = Math.max(1, page - 2);
            const end = Math.min(totalPages, page + 2);

            for (let i = start; i <= end; i++) {
              pages.push(i);
            }

            // Right ellipsis
            if (end < totalPages) {
              pages.push("...", totalPages);
            }

            return pages.map((p, i) =>
              p === "..." ? (
                <span
                  key={`ellipsis-${i}`}
                  className="px-2 text-gray-400"
                >
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p as number)}
                  className={`min-w-[40px] px-3 py-2 text-sm font-medium rounded-md border transition-colors ${p === page
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                    }`}
                >
                  {p}
                </button>
              )
            );
          })()}
        </div>

        {/* Next button */}
        <button
          onClick={handleNext}
          disabled={page === totalPages}
          className={`flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-md border transition-colors ${page === totalPages
            ? "bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed"
            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400"
            }`}
        >
          Next
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
  // return (
  //   <div className="mt-8 flex flex-col md:flex-row gap-4 items-center justify-between">
  //     {/* Page info */}
  //     <div className="flex items-center space-x-2">
  //       <span className="text-sm font-medium text-orange-800">
  //         Showing page {page} of {totalPages}
  //       </span>
  //       <div className="hidden sm:block">
  //         <span className="text-sm text-orange-600">
  //           ({totalData} total records)
  //         </span>
  //       </div>
  //     </div>

  //     {/* Pagination buttons */}
  //     <div className="flex items-center space-x-2">
  //       {/* Previous button */}
  //       <button
  //         onClick={handlePrevious}
  //         disabled={page === 1}
  //         className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${page === 1
  //             ? "bg-gray-200 text-gray-400 cursor-not-allowed"
  //             : "bg-white text-orange-600 shadow-lg border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 hover:scale-105"
  //           }`}
  //       >
  //         Previous
  //       </button>

  //       {/* Page numbers */}
  //       <div className="flex space-x-1">
  //         {(() => {
  //           const pages: (number | string)[] = [];
  //           const maxVisible = 5;

  //           // Left ellipsis
  //           if (page > 3) {
  //             pages.push(1, "...");
  //           }

  //           const start = Math.max(1, page - 2);
  //           const end = Math.min(totalPages, page + 2);

  //           for (let i = start; i <= end; i++) {
  //             pages.push(i);
  //           }

  //           // Right ellipsis
  //           if (end < totalPages) {
  //             pages.push("...", totalPages);
  //           }

  //           return pages.map((p, i) =>
  //             p === "..." ? (
  //               <span
  //                 key={`ellipsis-${i}`}
  //                 className="px-3 py-2 text-orange-600 font-bold"
  //               >
  //                 …
  //               </span>
  //             ) : (
  //               <button
  //                 key={p}
  //                 onClick={() => setPage(p as number)}
  //                 className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${p === page
  //                     ? "bg-orange-500 text-white shadow-xl scale-105"
  //                     : "bg-white text-orange-600 shadow-lg border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 hover:scale-105"
  //                   }`}
  //               >
  //                 {p}
  //               </button>
  //             )
  //           );
  //         })()}
  //       </div>

  //       {/* Next button */}
  //       <button
  //         onClick={handleNext}
  //         disabled={page === totalPages}
  //         className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${page === totalPages
  //             ? "bg-gray-200 text-gray-400 cursor-not-allowed"
  //             : "bg-white text-orange-600 shadow-lg border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 hover:scale-105"
  //           }`}
  //       >
  //         Next
  //       </button>
  //     </div>
  //   </div>
  // );
};

export default CustomPagination;