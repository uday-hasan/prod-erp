"use client";

import React, { useState } from "react";
// import { Input } from "@/components/ui/input";
import CustomInput from "@/components/shared/custom/CustomInput";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSuppliers } from "@/hooks/inventory/useSuppliers";
import AddSupplier from "./AddSupplier";
import EditSupplier from "./EditSupplier";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { History, Clock, FileText, Printer } from "lucide-react";
import { MATERIAL_STOCKS_API } from "@/api/api";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import useMeta from "@/hooks/useMeta";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import SupplierTransactionsPrintView from "./SupplierTransactionsPrintView";
import { Button } from "@/components/ui/button";
import CustomBasicSelect from "@/components/shared/custom/CustomBasicSelect";

// UI fallback image
const FallbackImage = () => (
  <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">
    N/A
  </div>
);

interface SupplierTransaction {
  id: number;
  supplier: {
    id: number;
    name: string;
    phone: string;
    company_name: string;
  };
  stock: {
    id: number;
    raw_material: string;
    imported_quantity: number;
  };
  date: string;
  amount: string;
  type: string;
  cr: number;
  dr: number;
  outstanding: number;
  opening_outstanding: number;
  action_by: {
    id: number;
    name: string;
    username: string;
    phone: string;
    email: string;
  };
  remarks: string;
  created_at: string;
}

const SuppliersManager = ({ supplier_type }: { supplier_type: "product" | "external" | "material" }) => {
  const { checkAccess } = useCheckPermission();
  const editSupplier = checkAccess("supplier.update");
  const viewSupplier = checkAccess("supplier.view");
  const listSuppliers = checkAccess("supplier.list");
  const addSupplier = checkAccess("supplier.create");
  const deleteSupplier = checkAccess("supplier.delete");
  const { token } = useSelector((state: RootState) => state.user);

  const {
    data: suppliers,
    setData: setSuppliers,
    loading,
    total,
    handleDelete,
    perPage,
    page,
    setPage,
    filters,
    setFilters,
  } = useSuppliers({ hasPermission: listSuppliers, supplier_type });

  // Transactions modal state
  const [openTransactionsModal, setOpenTransactionsModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const [transactions, setTransactions] = useState<SupplierTransaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactionsPage, setTransactionsPage] = useState(1);
  const [transactionsTotalPages, setTransactionsTotalPages] = useState(1);

  const [openPrintModal, setOpenPrintModal] = useState(false);

  // Company Info for Print
  const listMeta = checkAccess("settings.list");
  const { meta } = useMeta({ hasPermission: listMeta || true }); // Allow if can view suppliers
  const companyName = meta.find((item) => item.meta_key === "Company Name");
  const address = meta.find((item) => item.meta_key === "Company Address");
  const tel = meta.find((item) => item.meta_key === "Tel");
  const contact = meta.find((item) => item.meta_key === "Contact");
  const companyEmail = meta.find((item) => item.meta_key === "Email");
  const website = meta.find((item) => item.meta_key === "Website");
  const websiteLogo = meta.find((item) => item.meta_key === "Website Logo");

  const companyInfo = {
    name: companyName?.meta_value || "",
    address: address?.meta_value || "",
    contact: contact?.meta_value || "",
    tel: tel?.meta_value || "",
    email: companyEmail?.meta_value || "",
    website: website?.meta_value || "",
    logo: websiteLogo?.meta_value || "",
  };

  const fetchSupplierTransactions = async (supplierId: number) => {
    try {
      setTransactionsLoading(true);
      const response = await fetch(
        `${MATERIAL_STOCKS_API}/supplier/payments?supplier_id=${supplierId}&page=${transactionsPage}`,
        {
          method: "GET",
          headers: {
            "content-type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const result = await response.json();

      if (result.success) {
        setTransactions(result.data);
        if (result.meta) {
          setTransactionsTotalPages(result.meta.last_page || 1);
        }
      }
    } catch (err) {
      console.error("Error fetching supplier transactions:", err);
    } finally {
      setTransactionsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
      {/* Header Filters */}
      {(listSuppliers || addSupplier) && (
        <div className="mb-2 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            {listSuppliers && (
              <div className="flex gap-2">

                <CustomInput
                  placeholder="Search by supplier name or company..."
                  value={filters.name}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
                {supplier_type !== "product" && <div>
                  <CustomBasicSelect className="py-5" data={[
                    {
                      label: "All Suppliers",
                      value: "-1"
                    },
                    {
                      label: "Material",
                      value: "material"
                    },
                    {
                      label: "External",
                      value: "External"
                    },
                  ]}
                    value={filters.type || "material"}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, type: e as "material" | "external" | "-1", em: e === "-1" ? true : false }))
                    }
                  />
                </div>}
              </div>
            )}
            {addSupplier && <AddSupplier setSuppliers={setSuppliers} />}
          </div>
        </div>
      )}


      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
        {listSuppliers ? (
          <Table>
            <TableHeader>
              <TableRow className="bg-orange-600 text-white hover:bg-orange-600">
                <TableHead>Image</TableHead>
                <TableHead>Supplier Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Added</TableHead>
                {(editSupplier || viewSupplier || deleteSupplier) && (
                  <TableHead>Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || suppliers === null ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center text-orange-500"
                  >
                    Loading...
                  </TableCell>
                </TableRow>
              ) : suppliers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-gray-500">
                    No data found.
                  </TableCell>
                </TableRow>
              ) : (
                suppliers.map((s) => {
                  const date = new Date(s.created_at);
                  const addedDate = date.toLocaleDateString();
                  const addedTime = date.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <TableRow key={s.id}>
                      <TableCell>
                        {s.image ? (
                          <img
                            src={s.image.toString()}
                            alt={s.name}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <FallbackImage />
                        )}
                      </TableCell>
                      <TableCell>{s.name}</TableCell>
                      <TableCell>{s.company_name ? s.company_name : "N/A"}</TableCell>
                      <TableCell>{s?.email ? s.email : "N/A"}</TableCell>
                      <TableCell>{s.phone ? s.phone : "N/A"}</TableCell>
                      <TableCell>{s.address ? s.address : "N/A"}</TableCell>
                      <TableCell className="">
                        <span className="bg-orange-50 px-4 py-2 rounded-full capitalize">
                          {s.type}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col leading-tight">
                          <span>{addedDate}</span>
                          <small className="text-gray-500">{addedTime}</small>
                        </div>
                      </TableCell>
                      {(editSupplier || viewSupplier || deleteSupplier) && (
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {/* Hidden EditSupplier for programmatic trigger */}
                            <div style={{ display: 'none' }} id={`edit-supplier-${s.id}`}>
                              <EditSupplier
                                setSuppliers={setSuppliers}
                                supplier={s}
                              />
                            </div>

                            <CustomActionDropdown
                              canEdit={editSupplier}
                              // canDelete={true}
                              // handleDelete={() => handleDelete(s.id)}
                              handleEdit={() => {
                                // Trigger the hidden EditSupplier button
                                const editButton = document.querySelector(`#edit-supplier-${s.id} button`);
                                if (editButton) {
                                  (editButton as HTMLButtonElement).click();
                                }
                              }}
                            >
                              {/* {[
                                <MenubarItem
                                  key="transactions"
                                  onClick={() => {
                                    setSelectedSupplier(s);
                                    setTransactionsPage(1);
                                    setOpenTransactionsModal(true);
                                    fetchSupplierTransactions(s.id);
                                  }}
                                  className="cursor-pointer hover:bg-indigo-50 focus:bg-indigo-50 transition-colors group"
                                >
                                  <div className="flex items-center gap-3 w-full py-1">
                                    <div className="w-8 h-8 rounded-md bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                                      <FileText className="h-4 w-4 text-indigo-600" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600">
                                      Show Statement
                                    </span>
                                  </div>
                                </MenubarItem>
                              ]} */}
                            </CustomActionDropdown>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        ) : (
          <Unauthorized requiredPermission="role.view" />
        )}
      </div>

      {/* Pagination */}
      <CustomPagination
        page={page}
        setPage={setPage}
        totalPages={Math.ceil(total / perPage)}
        totalData={total}
      />

      {/* Transactions Modal */}
      <Dialog open={openTransactionsModal} onOpenChange={setOpenTransactionsModal}>
        <DialogContent className="!min-w-[1500px] !max-w-[1500px] max-h-[80vh] overflow-y-auto">
          <DialogHeader className="flex flex-row justify-between pr-5">
            <DialogTitle className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <History className="w-5 h-5 text-orange-600" />
              Supplier Transactions - {selectedSupplier?.name}
            </DialogTitle>
            <Button
              variant={"outline"}
              onClick={() => setOpenPrintModal(true)}
            >
              <Printer className="w-4 h-4" />
              Print
            </Button>
          </DialogHeader>

          {transactionsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-20 bg-gray-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No transactions available</p>
          ) : (
            <>
              {/* Header Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Supplier Name</label>
                  <p className="font-medium text-gray-900">{selectedSupplier?.name}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Email</label>
                  <p className="font-medium text-gray-900">{selectedSupplier?.email || selectedSupplier?.company_name || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Phone</label>
                  <p className="font-medium text-gray-900">{selectedSupplier?.phone || 'N/A'}</p>
                </div>
              </div>

              <div className="rounded-md border border-gray-200 overflow-hidden">
                <Table>
                  <TableHeader className="bg-orange-600 text-white hover:bg-orange-600">
                    <TableRow>
                      <TableHead className="font-semibold ">Date</TableHead>
                      <TableHead className="font-semibold ">Remarks</TableHead>
                      <TableHead className="text-center font-semibold ">Quantity</TableHead>
                      <TableHead className="text-right font-semibold ">Debit</TableHead>
                      <TableHead className="text-right font-semibold ">Credit</TableHead>
                      <TableHead className="text-right font-semibold ">Outstanding</TableHead>
                      <TableHead className="font-semibold ">Action By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id} className="hover:bg-amber-50/50">
                        <TableCell className="whitespace-nowrap">
                          <div className="text-sm">{formatDate(transaction.date)}</div>
                        </TableCell>
                        <TableCell className="max-w-xs" title={transaction.remarks}>
                          <div className="text-sm">{transaction.remarks}</div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-medium">{transaction.stock.imported_quantity}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          {transaction.dr > 0 ? (
                            <span className="font-semibold text-red-600">
                              {formatCurrency(transaction.dr)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {transaction.cr > 0 ? (
                            <span className="font-semibold text-green-600">
                              {formatCurrency(transaction.cr)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-bold text-orange-600">
                            {formatCurrency(transaction.outstanding)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="cursor-help text-blue-600 hover:underline decoration-dashed decoration-blue-300 underline-offset-4">
                                  {transaction.action_by.name}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent className="bg-white p-3 shadow-xl border border-gray-100 rounded-lg">
                                <div className="space-y-1">
                                  <p className="text-xs font-semibold text-gray-900 border-b pb-1 mb-1">User Details</p>
                                  <p className="text-xs text-gray-600"><span className="font-medium">Name:</span> {transaction.action_by.name}</p>
                                  <p className="text-xs text-gray-600"><span className="font-medium">Email:</span> {transaction.action_by.email}</p>
                                  <p className="text-xs text-gray-600"><span className="font-medium">Phone:</span> {transaction.action_by.phone}</p>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {transactionsTotalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t pt-4">
                  <button
                    onClick={() => {
                      setTransactionsPage((prev) => Math.max(1, prev - 1));
                      if (selectedSupplier) fetchSupplierTransactions(selectedSupplier.id);
                    }}
                    disabled={transactionsPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {transactionsPage} of {transactionsTotalPages}
                  </span>
                  <button
                    onClick={() => {
                      setTransactionsPage((prev) => Math.min(transactionsTotalPages, prev + 1));
                      if (selectedSupplier) fetchSupplierTransactions(selectedSupplier.id);
                    }}
                    disabled={transactionsPage === transactionsTotalPages}
                    className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Print View Modal */}
      {selectedSupplier && (
        <SupplierTransactionsPrintView
          isOpen={openPrintModal}
          onClose={() => setOpenPrintModal(false)}
          transactions={transactions}
          supplier={selectedSupplier}
          companyInfo={companyInfo}
        />
      )}
    </div >
  );
};

export default SuppliersManager;
