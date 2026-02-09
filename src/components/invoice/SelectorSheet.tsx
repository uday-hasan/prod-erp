"use client";

import { Dispatch, SetStateAction, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ICustomer } from "@/hooks/useCustomers";
import { IStaff } from "@/hooks/human-resource/useStaff";

interface SelectEntityProps<T extends ICustomer | IStaff> {
  title: string; // Title in sheet
  buttonLabel: string; // Button label
  data: T[]; // List of entities
  selected: T | null; // Currently selected
  onSelect: (entity: T) => void; // Selection handler
  loadMore?: () => void; // Pagination
  hasMore?: boolean; // Has more data?
  onSearch?: (query: string) => void; // Search handler
  addButton?: React.ReactNode; // Custom Add button (Add Customer)
  btnVariant?: "primary" | "default" | "outline";
  open?: boolean;
  setOpen?: (val: boolean) => void;
  filters: { name: string };
  setFilters: Dispatch<SetStateAction<{ name: string }>>;
  loading: boolean;
}

const SelectEntity = <T extends ICustomer | IStaff>({
  title,
  buttonLabel,
  data,
  selected,
  onSelect,
  loadMore,
  hasMore,
  onSearch,
  addButton,
  btnVariant = "default",
  open,
  setOpen,
  filters,
  setFilters,
  loading,
}: SelectEntityProps<T>) => {
  const [internalOpen, setInternalOpen] = useState(false);

  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = setOpen ?? setInternalOpen;

  return (
    <>
      <Button
        variant={btnVariant}
        // className="border-orange-500 text-orange-500 hover:bg-orange-50"
        onClick={() => setIsOpen(true)}
      >
        <Plus className="h-4 w-4 mr-1" />
        {buttonLabel}
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="right" className="w-[420px] p-0 bg-gray-50">
          {/* Header */}
          <SheetHeader className="p-5 border-b bg-white">
            <SheetTitle className="text-lg font-semibold">{title}</SheetTitle>
          </SheetHeader>

          <div className="flex items-center gap-2 flex-row-reverse">
            {/* Add New Button */}
            {addButton && <div className=" flex justify-end">{addButton}</div>}

            {/* Search Input */}
            <div className="pl-4 ">
              <input
                type="text"
                placeholder="Search..."
                value={filters.name}
                onChange={(e) => {
                  setFilters((prev) => ({ ...prev, name: e.target.value }));
                }}
                className="w-full px-3 py-1.5 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white"
              />
            </div>
          </div>

          {/* List */}
          {loading ? (
            <div className="mt-3 overflow-y-auto max-h-[calc(100vh-220px)] space-y-3 px-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="p-4 border-b border-gray-200 animate-pulse"
                >
                  <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 w-24 bg-gray-200 rounded mb-1"></div>
                  <div className="h-3 w-20 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 overflow-y-auto max-h-[calc(100vh-220px)]">
              {data.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelect(item);
                    setIsOpen(false);
                  }}
                  className={`px-4 py-3 border-b cursor-pointer hover:bg-orange-50 transition ${selected?.id === item.id
                    ? "bg-orange-50/70 border-l-4 border-l-orange-500"
                    : "border-l-4 border-l-transparent"
                    }`}
                >
                  <p className="font-semibold text-sm text-gray-900">
                    {"company_name" in item ? `${item.company_name} - ${item.name}` : item.name}
                  </p>

                  {item.phone && (
                    <p className="text-sm text-gray-600">{item.phone}</p>
                  )}

                  {item.email && (
                    <p className="text-xs text-gray-500">{item.email}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};

export default SelectEntity;
