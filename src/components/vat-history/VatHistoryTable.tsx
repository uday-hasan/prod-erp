// "use client";
// import React, { useState, useMemo, useEffect } from "react";

// // ---------- Types ----------
// interface VatRow {
//   id: string;
//   orderId: string;
//   vatAmount: number;
//   date: string;
// }

// // ---------- Utils ----------
// const currency = (n: number) =>
//   new Intl.NumberFormat(undefined, {
//     style: "currency",
//     currency: "USD",
//   }).format(n);

// const formatDate = (iso: string) => {
//   const d = new Date(iso);
//   return d.toLocaleDateString();
// };

// // Generate mock VAT history
// const generateMockVatData = (count = 150): VatRow[] => {
//   const rows: VatRow[] = [];
//   for (let i = 1; i <= count; i++) {
//     rows.push({
//       id: String(i),
//       orderId: `ORD-${1000 + i}`,
//       vatAmount: Math.floor(Math.random() * 50) + 5, // between $5–55
//       date: new Date(
//         Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 365
//       ).toISOString(),
//     });
//   }
//   return rows;
// };

// // ---------- Confirmation Modal ----------
// const ConfirmDialog: React.FC<{
//   open: boolean;
//   message: string;
//   onCancel: () => void;
//   onConfirm: () => void;
// }> = ({ open, message, onCancel, onConfirm }) => {
//   if (!open) return null;
//   return (
//     <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
//       <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full">
//         <h2 className="text-lg font-bold text-gray-900 mb-4">Confirm Action</h2>
//         <p className="text-sm text-gray-700 mb-6">{message}</p>
//         <div className="flex justify-end gap-3">
//           <button
//             onClick={onCancel}
//             className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={onConfirm}
//             className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold shadow hover:bg-red-700"
//           >
//             Delete
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ---------- Main Component ----------
// const VatHistoryTable: React.FC = () => {
//   const [data, setData] = useState<VatRow[]>([]);
//   const [selected, setSelected] = useState<Record<string, boolean>>({});
//   const [query, setQuery] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const [confirmOpen, setConfirmOpen] = useState(false);

//   // Generate mock data only on client
//   useEffect(() => {
//     setData(generateMockVatData(150));
//   }, []);

//   // Filtering
//   const filtered = useMemo(() => {
//     return data.filter((row) =>
//       row.orderId.toLowerCase().includes(query.toLowerCase())
//     );
//   }, [data, query]);

//   // Pagination
//   const pageSize = 10;
//   const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
//   const page = Math.min(currentPage, totalPages);
//   const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

//   // Selections
//   const allOnPageSelected =
//     paged.length > 0 && paged.every((r) => selected[r.id]);
//   const toggleSelectAllPage = () => {
//     const next = { ...selected };
//     if (allOnPageSelected) {
//       paged.forEach((r) => delete next[r.id]);
//     } else {
//       paged.forEach((r) => (next[r.id] = true));
//     }
//     setSelected(next);
//   };

//   const handleDelete = () => {
//     const ids = Object.keys(selected).filter((k) => selected[k]);
//     setData((prev) => prev.filter((row) => !ids.includes(row.id)));
//     setSelected({});
//     setConfirmOpen(false);
//   };

//   return (
//     <div className="bg-orange-50/30 p-6 rounded-2xl border border-orange-100">
//       {/* Header */}
//       <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <div className="relative">
//           <input
//             value={query}
//             onChange={(e) => {
//               setCurrentPage(1);
//               setQuery(e.target.value);
//             }}
//             placeholder="Search by Order ID..."
//             className="w-72 rounded-lg border-2 border-orange-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 placeholder-gray-500 transition-all focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
//           />
//         </div>
//         <button
//           disabled={
//             Object.keys(selected).filter((k) => selected[k]).length === 0
//           }
//           onClick={() => setConfirmOpen(true)}
//           className={`px-6 py-2 rounded-lg text-sm font-semibold shadow-lg transition-all ${
//             Object.keys(selected).filter((k) => selected[k]).length === 0
//               ? "bg-gray-300 text-gray-600 cursor-not-allowed"
//               : "bg-red-600 text-white hover:bg-red-700"
//           }`}
//         >
//           Delete Selected
//         </button>
//       </div>

//       {/* Table */}
//       <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
//         <div className="overflow-x-auto">
//           <table className="min-w-full">
//             <thead>
//               <tr className="bg-orange-600 text-white">
//                 <th className="px-6 py-4 text-left">
//                   <input
//                     type="checkbox"
//                     checked={allOnPageSelected}
//                     onChange={toggleSelectAllPage}
//                     className="h-5 w-5 rounded border-2 border-orange-300 bg-white/20 text-orange-600 focus:ring-2 focus:ring-orange-300"
//                   />
//                 </th>
//                 <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
//                   Order ID
//                 </th>
//                 <th className="px-6 py-4 text-right text-sm font-bold uppercase tracking-wider">
//                   VAT Amount
//                 </th>
//                 <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
//                   Date
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-orange-100">
//               {paged.map((row, idx) => {
//                 const isEven = idx % 2 === 0;
//                 return (
//                   <tr
//                     key={row.id}
//                     className={`transition hover:bg-orange-50 ${
//                       isEven ? "bg-orange-50/30" : "bg-white"
//                     }`}
//                   >
//                     <td className="px-6 py-4">
//                       <input
//                         type="checkbox"
//                         checked={!!selected[row.id]}
//                         onChange={(e) =>
//                           setSelected((s) => ({
//                             ...s,
//                             [row.id]: e.target.checked,
//                           }))
//                         }
//                         className="h-5 w-5 rounded border-2 border-orange-300 text-orange-600 focus:ring-2 focus:ring-orange-500"
//                       />
//                     </td>
//                     <td className="px-6 py-4 font-semibold text-gray-900">
//                       {row.orderId}
//                     </td>
//                     <td className="px-6 py-4 text-right font-bold text-gray-800">
//                       {currency(row.vatAmount)}
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-700">
//                       {formatDate(row.date)}
//                     </td>
//                   </tr>
//                 );
//               })}

//               {paged.length === 0 && (
//                 <tr>
//                   <td
//                     colSpan={4}
//                     className="px-6 py-16 text-center text-orange-600 font-semibold"
//                   >
//                     No results found
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Pagination */}
//       <div className="mt-6 flex items-center justify-between">
//         <div className="text-sm text-orange-800 font-medium">
//           Showing page {page} of {totalPages} ({filtered.length} records)
//         </div>
//         <div className="flex space-x-1">
//           {(() => {
//             const pages: (number | string)[] = [];
//             if (page > 3) pages.push(1, "...");
//             const start = Math.max(1, page - 2);
//             const end = Math.min(totalPages, page + 2);
//             for (let i = start; i <= end; i++) pages.push(i);
//             if (end < totalPages) pages.push("...", totalPages);

//             return pages.map((p, i) =>
//               p === "..." ? (
//                 <span
//                   key={p.concat(i.toString())}
//                   className="px-3 py-2 text-orange-600 font-bold"
//                 >
//                   …
//                 </span>
//               ) : (
//                 <button
//                   key={p}
//                   onClick={() => setCurrentPage(p as number)}
//                   className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
//                     p === page
//                       ? "bg-orange-500 text-white shadow scale-105"
//                       : "bg-white text-orange-600 border border-orange-200 hover:bg-orange-50"
//                   }`}
//                 >
//                   {p}
//                 </button>
//               )
//             );
//           })()}
//         </div>
//       </div>

//       {/* Delete Confirmation */}
//       <ConfirmDialog
//         open={confirmOpen}
//         message="Are you sure you want to delete the selected records? This action cannot be undone."
//         onCancel={() => setConfirmOpen(false)}
//         onConfirm={handleDelete}
//       />
//     </div>
//   );
// };

// export default VatHistoryTable;

"use client";
import React, { useState, useMemo, useEffect } from "react";

// ---------- Types ----------
interface VatRow {
  id: string;
  orderId: string;
  vatAmount: number;
  date: string;
}

// ---------- Utils ----------
const currency = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n);

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString();
};

// Generate mock VAT history
const generateMockVatData = (count = 150): VatRow[] => {
  const rows: VatRow[] = [];
  for (let i = 1; i <= count; i++) {
    rows.push({
      id: String(i),
      orderId: `ORD-${1000 + i}`,
      vatAmount: Math.floor(Math.random() * 50) + 5, // between $5–55
      date: new Date(
        Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 365
      ).toISOString(),
    });
  }
  return rows;
};

// ---------- Confirmation Modal ----------
const ConfirmDialog: React.FC<{
  open: boolean;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ open, message, onCancel, onConfirm }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full mx-4">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Confirm Action</h2>
        <p className="text-sm text-gray-700 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold shadow hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ---------- Main Component ----------
const VatHistoryTable: React.FC = () => {
  const [data, setData] = useState<VatRow[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Generate mock data only on client
  useEffect(() => {
    setData(generateMockVatData(150));
  }, []);

  // Filtering
  const filtered = useMemo(() => {
    return data.filter((row) =>
      row.orderId.toLowerCase().includes(query.toLowerCase())
    );
  }, [data, query]);

  // Pagination
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Selections
  const allOnPageSelected =
    paged.length > 0 && paged.every((r) => selected[r.id]);
  const toggleSelectAllPage = () => {
    const next = { ...selected };
    if (allOnPageSelected) {
      paged.forEach((r) => delete next[r.id]);
    } else {
      paged.forEach((r) => (next[r.id] = true));
    }
    setSelected(next);
  };

  const handleDelete = () => {
    const ids = Object.keys(selected).filter((k) => selected[k]);
    setData((prev) => prev.filter((row) => !ids.includes(row.id)));
    setSelected({});
    setConfirmOpen(false);
  };

  return (
    <div className="bg-orange-50/30 p-4 sm:p-6 rounded-2xl border border-orange-100 w-full max-w-full">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative w-full sm:w-auto">
          <input
            value={query}
            onChange={(e) => {
              setCurrentPage(1);
              setQuery(e.target.value);
            }}
            placeholder="Search by Order ID..."
            className="w-full sm:w-72 rounded-lg border-2 border-orange-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 placeholder-gray-500 transition-all focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
          />
        </div>
        <button
          disabled={
            Object.keys(selected).filter((k) => selected[k]).length === 0
          }
          onClick={() => setConfirmOpen(true)}
          className={`px-6 py-2 rounded-lg text-sm font-semibold shadow-lg transition-all w-full sm:w-auto ${
            Object.keys(selected).filter((k) => selected[k]).length === 0
              ? "bg-gray-300 text-gray-600 cursor-not-allowed"
              : "bg-red-600 text-white hover:bg-red-700"
          }`}
        >
          Delete Selected
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-orange-600 text-white">
                <th className="px-4 sm:px-6 py-3 sm:py-4 text-left">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAllPage}
                    className="h-5 w-5 rounded border-2 border-orange-300 bg-white/20 text-orange-600 focus:ring-2 focus:ring-orange-300"
                  />
                </th>
                <th className="px-4 sm:px-6 py-3 sm:py-4 text-left font-bold uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-4 sm:px-6 py-3 sm:py-4 text-right font-bold uppercase tracking-wider">
                  VAT Amount
                </th>
                <th className="px-4 sm:px-6 py-3 sm:py-4 text-left font-bold uppercase tracking-wider">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {paged.map((row, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <tr
                    key={row.id}
                    className={`transition hover:bg-orange-50 ${
                      isEven ? "bg-orange-50/30" : "bg-white"
                    }`}
                  >
                    <td className="px-4 sm:px-6 py-3 sm:py-4">
                      <input
                        type="checkbox"
                        checked={!!selected[row.id]}
                        onChange={(e) =>
                          setSelected((s) => ({
                            ...s,
                            [row.id]: e.target.checked,
                          }))
                        }
                        className="h-5 w-5 rounded border-2 border-orange-300 text-orange-600 focus:ring-2 focus:ring-orange-500"
                      />
                    </td>
                    <td className="px-4 sm:px-6 py-3 sm:py-4 font-semibold text-gray-900">
                      {row.orderId}
                    </td>
                    <td className="px-4 sm:px-6 py-3 sm:py-4 text-right font-bold text-gray-800">
                      {currency(row.vatAmount)}
                    </td>
                    <td className="px-4 sm:px-6 py-3 sm:py-4 text-gray-700">
                      {formatDate(row.date)}
                    </td>
                  </tr>
                );
              })}

              {paged.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-16 text-center text-orange-600 font-semibold"
                  >
                    No results found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm text-orange-800 font-medium text-center sm:text-left">
          Showing page {page} of {totalPages} ({filtered.length} records)
        </div>
        <div className="flex flex-wrap justify-center sm:justify-end space-x-1">
          {(() => {
            const pages: (number | string)[] = [];
            if (page > 3) pages.push(1, "...");
            const start = Math.max(1, page - 2);
            const end = Math.min(totalPages, page + 2);
            for (let i = start; i <= end; i++) pages.push(i);
            if (end < totalPages) pages.push("...", totalPages);

            return pages.map((p, i) =>
              p === "..." ? (
                <span
                  key={p.concat(i.toString())}
                  className="px-3 py-2 text-orange-600 font-bold"
                >
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p as number)}
                  className={`rounded-lg px-3 sm:px-4 py-2 text-sm font-bold transition ${
                    p === page
                      ? "bg-orange-500 text-white shadow scale-105"
                      : "bg-white text-orange-600 border border-orange-200 hover:bg-orange-50"
                  }`}
                >
                  {p}
                </button>
              )
            );
          })()}
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={confirmOpen}
        message="Are you sure you want to delete the selected records? This action cannot be undone."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default VatHistoryTable;
