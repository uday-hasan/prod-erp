"use client";
import React from "react";

export interface VatRow {
  id: string;
  details: string;
  percentage: number; // e.g., 15 for 15%
  status: "Active" | "Inactive";
  createdAt: string; // ISO date for audit if needed
}

interface VatSettingsTableProps {
  data: VatRow[];
}

const AddVatDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    details: string;
    percentage: number;
    status: "Active" | "Inactive";
  }) => void;
}> = ({ open, onClose, onConfirm }) => {
  const [details, setDetails] = React.useState("");
  const [percentage, setPercentage] = React.useState<number>(0);
  const [status, setStatus] = React.useState<"Active" | "Inactive">("Active");

  React.useEffect(() => {
    if (open) {
      setDetails("");
      setPercentage(0);
      setStatus("Active");
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* modal */}
      <div className="relative z-10 w-full max-w-md sm:max-w-lg rounded-xl bg-white p-4 sm:p-6 shadow-lg max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900">Add VAT</h3>

        <div className="mt-4 space-y-4">
          {/* VAT Details */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              VAT Details
            </label>
            <input
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g., Standard VAT"
              className="w-full rounded-md border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            />
          </div>

          {/* VAT Percentage */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              VAT Percentage
            </label>
            <input
              type="number"
              value={percentage}
              onChange={(e) => setPercentage(parseFloat(e.target.value || "0"))}
              min={0}
              step={0.01}
              className="w-full rounded-md border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "Active" | "Inactive")
              }
              className="w-full rounded-md border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-5 flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() =>
              onConfirm({
                details: details.trim() || "Untitled VAT",
                percentage: Math.max(0, percentage),
                status,
              })
            }
            className="rounded-md bg-orange-600 px-3 py-2 text-sm font-medium text-white hover:bg-orange-700"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

const VatSettingsTable: React.FC<VatSettingsTableProps> = ({ data }) => {
  const [rows, setRows] = React.useState<VatRow[]>(data);
  const [query, setQuery] = React.useState(""); // search by details
  const [selected, setSelected] = React.useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = React.useState(1);
  const [addOpen, setAddOpen] = React.useState(false);

  const filtered = React.useMemo(() => {
    return rows.filter((r) =>
      query ? r.details.toLowerCase().includes(query.toLowerCase()) : true
    );
  }, [rows, query]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const allOnPageSelected =
    paged.length > 0 && paged.every((r) => selected[r.id]);
  const toggleSelectAllPage = () => {
    const next = { ...selected };
    if (allOnPageSelected) paged.forEach((r) => delete next[r.id]);
    else paged.forEach((r) => (next[r.id] = true));
    setSelected(next);
  };

  const deleteSelected = () => {
    const ids = Object.keys(selected).filter((k) => selected[k]);
    if (ids.length === 0) return;
    setRows((prev) => prev.filter((r) => !ids.includes(r.id)));
    setSelected({});
  };

  const addVat = (payload: {
    details: string;
    percentage: number;
    status: "Active" | "Inactive";
  }) => {
    const next: VatRow = {
      id: (rows.length
        ? Math.max(...rows.map((r) => Number(r.id))) + 1
        : 1
      ).toString(),
      details: payload.details,
      percentage: payload.percentage,
      status: payload.status,
      createdAt: new Date().toISOString(),
    };
    setRows((prev) => [next, ...prev]);
    setAddOpen(false);
    setCurrentPage(1);
  };

  return (
    <div className=" bg-amber-50/30 p-3 md:p-6 rounded-2xl  border border-orange-100">
      {/* Header Section with Filters */}
      <div className="mb-8 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-orange-800">
                Search Details
              </label>
              <div className="relative">
                <input
                  value={query}
                  onChange={(e) => {
                    setCurrentPage(1);
                    setQuery(e.target.value);
                  }}
                  placeholder="Enter VAT details..."
                  className="w-full rounded-lg border-2 border-orange-200 bg-white/80 px-4 py-3 text-sm font-medium text-gray-800 placeholder-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-200/50"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  <svg
                    className="h-5 w-5 text-orange-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-orange-600 hover:to-orange-700 hover:shadow-xl active:scale-95"
            >
              + Add VAT
            </button>
            <button
              onClick={deleteSelected}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-red-600 hover:to-red-700 hover:shadow-xl active:scale-95"
            >
              Delete Selected
            </button>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-xl shadow-lg border border-orange-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-orange-600 text-white">
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAllPage}
                    className="h-5 w-5 rounded border-2 border-orange-300 bg-white/20 text-orange-600 focus:ring-2 focus:ring-orange-300 focus:ring-offset-0"
                  />
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  #
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  VAT Details
                </th>
                <th className="px-6 py-4 text-right text-sm font-bold uppercase tracking-wider">
                  VAT Percentage
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-center text-sm font-bold uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {paged.map((row, index) => {
                const isEven = index % 2 === 0;
                return (
                  <tr
                    key={row.id}
                    className={`transition-all  hover:bg-amber-50/50  ${isEven ? "bg-orange-25/30" : "bg-white"
                      }`}
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={!!selected[row.id]}
                        onChange={(e) =>
                          setSelected((s) => ({
                            ...s,
                            [row.id]: e.target.checked,
                          }))
                        }
                        className="h-5 w-5 rounded border-2 border-orange-300 text-orange-600 focus:ring-2 focus:ring-orange-500 focus:ring-offset-0"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <span className="inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-sm font-bold text-orange-800">
                          {index + 1 + (page - 1) * pageSize}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-900">
                        {row.details}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-lg font-bold text-gray-900">
                        {row.percentage.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {row.status === "Active" ? (
                        <span className="inline-flex items-center rounded-full bg-green-500/90 px-3 py-1 text-xs font-bold text-white">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-gray-400 px-3 py-1 text-xs font-bold text-white">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {/* <ActionsDropdown
                        onView={() => alert(`View VAT ${row.id}`)}
                        onReturn={() =>
                          alert(`Toggle/Edit not implemented (demo)`)
                        }
                        onRefund={() =>
                          alert(`Single delete not implemented (demo)`)
                        }
                      /> */}
                    </td>
                  </tr>
                );
              })}

              {paged.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <svg
                        className="h-16 w-16 text-orange-300 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
                        />
                      </svg>
                      <p className="text-xl font-semibold text-orange-600">
                        No results found
                      </p>
                      <p className="text-sm text-orange-500 mt-1">
                        Try adjusting your search filters
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="mt-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-orange-800">
            Showing page {page} of {totalPages}
          </span>
          <div className="hidden sm:block">
            <span className="text-sm text-orange-600">
              ({filtered.length} total records)
            </span>
          </div>
        </div>

        <div className="flex space-x-1">
          {(() => {
            const pages: (number | string)[] = [];
            const start = Math.max(1, page - 2);
            const end = Math.min(totalPages, page + 2);
            if (page > 3) pages.push(1, "...");
            for (let i = start; i <= end; i++) pages.push(i);
            if (end < totalPages) pages.push("...", totalPages);

            return pages.map((p, i) =>
              p === "..." ? (
                <span
                  key={`ellipsis-${i}`}
                  className="px-3 py-2 text-orange-600 font-bold"
                >
                  …
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p as number)}
                  className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${p === page
                      ? "bg-orange-500 text-white shadow-xl scale-105"
                      : "bg-white text-orange-600 shadow-lg border-2 border-orange-200 hover:bg-orange-50 hover:border-orange-300 hover:scale-105"
                    }`}
                >
                  {p}
                </button>
              )
            );
          })()}
        </div>
      </div>

      {/* Add modal */}
      <AddVatDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onConfirm={addVat}
      />
    </div>
  );
};

export default VatSettingsTable;
