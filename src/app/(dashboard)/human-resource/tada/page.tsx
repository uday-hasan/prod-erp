"use client";

import { useState } from "react";
import { useTada, TadaType } from "@/hooks/human-resource/useTada";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/fotmatCurrency";
import { Loader2, CheckCircle2, ArrowLeft, Save, X } from "lucide-react";
import CustomActionDropdown from "@/components/shared/custom/CustomActionDropdown";
import { Button } from "@/components/ui/button";
import useCheckPermission from "@/hooks/useCheckPermission";
import Unauthorized from "@/components/auth/Unauthorized";
import CustomPagination from "@/components/shared/custom/CustomPagination";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/rootReducer";
import { toast } from "sonner";
import { TADA_API } from "@/api/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import CustomInput from "@/components/shared/custom/CustomInput";


const TadaPage = () => {
    const router = useRouter();
    const { checkAccess } = useCheckPermission();
    const listTada = checkAccess("tada.list");
    const approveTada = checkAccess("tada.update");
    const editTada = checkAccess("tada.update");

    const {
        loading,
        data: tadaRecords,
        total,
        setData: setTadaRecords,
        perPage,
        page,
        setPage,
        refetch,
    } = useTada({ hasPermission: listTada });

    const { token } = useSelector((state: RootState) => state.user);
    const [approvingId, setApprovingId] = useState<number | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingTada, setEditingTada] = useState<TadaType | null>(null);
    const [editForm, setEditForm] = useState({
        sources_of_costing: "",
        amount: "",
        date: "",
        remarks: "",
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingTada, setViewingTada] = useState<TadaType | null>(null);

    const handleApprove = async (id: number) => {
        try {
            setApprovingId(id);
            const res = await fetch(`${TADA_API}/${id}/approve`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            const json = await res.json();

            if (json.success) {
                toast(json.message || "TA-DA approved successfully", {
                    position: "top-right",
                    duration: 2500,
                    style: {
                        background: "#FFF7ED",
                        color: "#C2410C",
                        border: "1px solid #FDBA74",
                        fontWeight: "600",
                    },
                });
                refetch();
            } else {
                toast(json.message || "Failed to approve TA-DA", {
                    position: "top-right",
                    duration: 3000,
                    style: {
                        background: "#FEF2F2",
                        color: "#B91C1C",
                        border: "1px solid #FCA5A5",
                        fontWeight: "600",
                    },
                });
            }
        } catch (error) {
            console.error("Error approving TA-DA:", error);
            toast("Something went wrong!", {
                position: "top-right",
                duration: 3000,
                style: {
                    background: "#FEF2F2",
                    color: "#B91C1C",
                    border: "1px solid #FCA5A5",
                    fontWeight: "600",
                },
            });
        } finally {
            setApprovingId(null);
        }
    };

    const handleEdit = (tada: TadaType) => {
        setEditingTada(tada);
        setEditForm({
            sources_of_costing: tada.sources_of_costing,
            amount: tada.amount,
            date: tada.date,
            remarks: tada.remarks || "",
        });
        setIsEditModalOpen(true);
    };

    const handleViewDetails = (tada: TadaType) => {
        setViewingTada(tada);
        setIsViewModalOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!editingTada) return;

        try {
            setIsSaving(true);
            const res = await fetch(`${TADA_API}/${editingTada.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    sources_of_costing: editForm.sources_of_costing,
                    amount: parseFloat(editForm.amount),
                    date: editForm.date,
                    remarks: editForm.remarks,
                }),
            });
            const json = await res.json();

            if (json.success) {
                toast(json.message || "TA-DA updated successfully", {
                    position: "top-right",
                    duration: 2500,
                    style: {
                        background: "#FFF7ED",
                        color: "#C2410C",
                        border: "1px solid #FDBA74",
                        fontWeight: "600",
                    },
                });
                setIsEditModalOpen(false);
                setEditingTada(null);
                refetch();
            } else {
                toast(json.message || "Failed to update TA-DA", {
                    position: "top-right",
                    duration: 3000,
                    style: {
                        background: "#FEF2F2",
                        color: "#B91C1C",
                        border: "1px solid #FCA5A5",
                        fontWeight: "600",
                    },
                });
            }
        } catch (error) {
            console.error("Error updating TA-DA:", error);
            toast("Something went wrong!", {
                position: "top-right",
                duration: 3000,
                style: {
                    background: "#FEF2F2",
                    color: "#B91C1C",
                    border: "1px solid #FCA5A5",
                    fontWeight: "600",
                },
            });
        } finally {
            setIsSaving(false);
        }
    };

    const getStatusBadgeClass = (status: string) => {
        switch (status.toLowerCase()) {
            case "approved":
                return "bg-green-100 text-green-800";
            case "pending":
                return "bg-yellow-100 text-yellow-800";
            case "rejected":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    if (!listTada) {
        return <Unauthorized requiredPermission="tada.list" />;
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2
                        className="animate-spin text-orange-500 mx-auto mb-4"
                        size={48}
                    />
                    <p className="text-gray-600">Loading TA-DA records...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-amber-50/30 p-3 md:p-6 rounded-2xl border border-orange-100">
            {/* Header Section */}
            <div className="mb-6 md:bg-white/70 backdrop-blur-sm rounded-xl md:p-6 md:shadow-lg md:border border-orange-100">
                <div className="flex items-center gap-4 mb-4">
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => router.push("/")}
                        className="shrink-0"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-1">
                            TA-DA Management
                        </h1>
                        <p className="text-gray-600">
                            View and manage Travel Allowance - Daily Allowance records
                        </p>
                    </div>
                </div>
            </div>

            {/* Table Section */}
            <div className="overflow-x-auto rounded-xl border border-orange-200 bg-white shadow-lg">
                {tadaRecords && tadaRecords.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        No TA-DA records found
                    </div>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-orange-600 hover:bg-orange-600 text-white">
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                                        Employee
                                    </TableHead>
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                                        Source of Costing
                                    </TableHead>
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                                        Amount
                                    </TableHead>
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                                        Date
                                    </TableHead>
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                                        Status
                                    </TableHead>
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                                        Approved By
                                    </TableHead>
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4">
                                        Remarks
                                    </TableHead>
                                    <TableHead className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tadaRecords?.map((tada) => (
                                    <TableRow key={tada.id}>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <div className="space-y-1">
                                                <p className="font-semibold text-gray-900">
                                                    {tada.employee?.name || "N/A"}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {tada.employee?.designation || "N/A"}
                                                </p>
                                                {tada.employee?.phone && (
                                                    <p className="text-xs text-gray-400">
                                                        {tada.employee.phone}
                                                    </p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <span className="text-gray-900">
                                                {tada.sources_of_costing}
                                            </span>
                                        </TableCell>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <span className="font-semibold text-orange-600">
                                                {formatCurrency(parseFloat(tada.amount))}
                                            </span>
                                        </TableCell>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <span className="text-gray-900">{tada.date}</span>
                                        </TableCell>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                                                        tada.status
                                                    )}`}
                                                >
                                                    {tada.status}
                                                </span>
                                                {tada.status === "pending" && approveTada && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleApprove(tada.id)}
                                                        disabled={approvingId === tada.id}
                                                        className="border-green-500 text-green-600 hover:bg-green-50"
                                                    >
                                                        {approvingId === tada.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                                                Approve
                                                            </>
                                                        )}
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <span className="text-gray-900">
                                                {tada.approved_by_user?.name || "-"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <span className="text-gray-600">
                                                {tada.remarks || "-"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="px-3 sm:px-6 py-4">
                                            <div className="flex items-center justify-center">
                                                <CustomActionDropdown
                                                    canView={true}
                                                    handleView={() => handleViewDetails(tada)}
                                                    canEdit={tada.status === "pending" && editTada}
                                                    handleEdit={() => handleEdit(tada)}
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {/* Pagination */}
                        <div className="px-8 py-4">
                            <CustomPagination
                                page={page}
                                setPage={setPage}
                                totalData={total}
                                totalPages={Math.ceil(total / perPage)}
                            />
                        </div>
                    </>
                )}
            </div>

            {/* Edit Modal */}
            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-gray-900">
                            Edit TA-DA Record
                        </DialogTitle>
                        <DialogClose className="absolute right-4 top-4" />
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <CustomInput
                            label="Source of Costing"
                            type="text"
                            value={editForm.sources_of_costing}
                            onChange={(e) =>
                                setEditForm({ ...editForm, sources_of_costing: e.target.value })
                            }
                            placeholder="e.g., Food, Travel"
                            required
                        />

                        <CustomInput
                            label="Amount (৳)"
                            type="number"
                            value={editForm.amount}
                            onChange={(e) =>
                                setEditForm({ ...editForm, amount: e.target.value })
                            }
                            placeholder="Enter amount"
                            required
                        />

                        <CustomInput
                            label="Date"
                            type="date"
                            value={editForm.date}
                            onChange={(e) =>
                                setEditForm({ ...editForm, date: e.target.value })
                            }
                            required
                        />

                        <CustomInput
                            label="Remarks"
                            type="text"
                            value={editForm.remarks}
                            onChange={(e) =>
                                setEditForm({ ...editForm, remarks: e.target.value })
                            }
                            placeholder="Optional remarks"
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setIsEditModalOpen(false)}
                            disabled={isSaving}
                        >
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleSaveEdit}
                            disabled={isSaving || !editForm.sources_of_costing || !editForm.amount || !editForm.date}
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="h-4 w-4 mr-2" />
                                    Save Changes
                                </>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* View Details Modal */}
            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold text-gray-900">
                            TA-DA Details
                        </DialogTitle>
                        <DialogClose className="absolute right-4 top-4" />
                    </DialogHeader>

                    {viewingTada && (
                        <div className="space-y-6 py-4">
                            {/* Employee Information */}
                            <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-lg border border-orange-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <span className="w-1.5 h-6 bg-orange-500 rounded-full"></span>
                                    Employee Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-sm text-gray-600">Name</p>
                                        <p className="font-semibold text-gray-900">
                                            {viewingTada.employee?.name || "N/A"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Designation</p>
                                        <p className="font-semibold text-gray-900">
                                            {viewingTada.employee?.designation || "N/A"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Phone</p>
                                        <p className="font-semibold text-gray-900">
                                            {viewingTada.employee?.phone || "N/A"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Email</p>
                                        <p className="font-semibold text-gray-900">
                                            {viewingTada.employee?.email || "N/A"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">User Type</p>
                                        <p className="font-semibold text-gray-900 capitalize">
                                            {viewingTada.employee?.user_type || "N/A"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Status</p>
                                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${viewingTada.employee?.status === "active"
                                                ? "bg-green-100 text-green-800"
                                                : "bg-red-100 text-red-800"
                                            }`}>
                                            {viewingTada.employee?.status || "N/A"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* TA-DA Information */}
                            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg border border-blue-200">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                                    TA-DA Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-sm text-gray-600">Source of Costing</p>
                                        <p className="font-semibold text-gray-900">
                                            {viewingTada.sources_of_costing}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Amount</p>
                                        <p className="font-semibold text-orange-600 text-lg">
                                            {formatCurrency(parseFloat(viewingTada.amount))}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Date</p>
                                        <p className="font-semibold text-gray-900">
                                            {viewingTada.date}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Status</p>
                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                                            viewingTada.status
                                        )}`}>
                                            {viewingTada.status}
                                        </span>
                                    </div>
                                    <div className="md:col-span-2">
                                        <p className="text-sm text-gray-600">Remarks</p>
                                        <p className="font-semibold text-gray-900">
                                            {viewingTada.remarks || "No remarks"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Created At</p>
                                        <p className="font-semibold text-gray-900">
                                            {new Date(viewingTada.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Approval Information */}
                            {viewingTada.approved_by_user && (
                                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                        <span className="w-1.5 h-6 bg-green-500 rounded-full"></span>
                                        Approval Information
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-sm text-gray-600">Approved By</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.approved_by_user.name}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Approver Email</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.approved_by_user.email}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Approver Phone</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.approved_by_user.phone}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Approver Designation</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.approved_by_user.designation}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Transaction Information */}
                            {viewingTada.transaction && (
                                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                        <span className="w-1.5 h-6 bg-purple-500 rounded-full"></span>
                                        Transaction Information
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div>
                                            <p className="text-sm text-gray-600">Transaction ID</p>
                                            <p className="font-semibold text-gray-900">
                                                #{viewingTada.transaction.id}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Expense Type</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.expense_type?.name || "N/A"}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Amount</p>
                                            <p className="font-semibold text-purple-600 text-lg">
                                                {formatCurrency(viewingTada.transaction.amount)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Expense Date</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.expense_date}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Status</p>
                                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${viewingTada.transaction.status === "paid"
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-yellow-100 text-yellow-800"
                                                }`}>
                                                {viewingTada.transaction.status}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Invoice Number</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.invoice_number || "N/A"}
                                            </p>
                                        </div>
                                        <div className="md:col-span-2">
                                            <p className="text-sm text-gray-600">Description</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.description}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Created By</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.creator?.name || "N/A"}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Transaction Approver</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.approver?.name || "N/A"}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Created At</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.created_at}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Updated At</p>
                                            <p className="font-semibold text-gray-900">
                                                {viewingTada.transaction.updated_at}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex justify-end">
                        <Button
                            variant="outline"
                            onClick={() => setIsViewModalOpen(false)}
                        >
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default TadaPage;
