"use client";
import React from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { IStaff } from "@/hooks/human-resource/useStaff";
import { Eye, Users } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
    open: boolean;
    setOpen: (open: boolean) => void;
    members: IStaff[];
    departmentName: string;
}

const DepartmentMembersModal: React.FC<Props> = ({
    open,
    setOpen,
    members,
    departmentName,
}) => {
    const router = useRouter();

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="!min-w-[800px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-2xl">
                        <Users className="w-6 h-6 text-orange-600" />
                        {departmentName} - Members ({members.length})
                    </DialogTitle>
                </DialogHeader>

                <div className="mt-4">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-orange-50 border-b border-orange-200">
                                    <th className="text-left p-3 font-semibold text-gray-700">
                                        Name
                                    </th>
                                    <th className="text-left p-3 font-semibold text-gray-700">
                                        Email
                                    </th>
                                    <th className="text-left p-3 font-semibold text-gray-700">
                                        Phone
                                    </th>
                                    <th className="text-center p-3 font-semibold text-gray-700">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                                    >
                                        <td className="p-3 text-gray-900">{user.name}</td>
                                        <td className="p-3 text-gray-600">{user.email}</td>
                                        <td className="p-3 text-gray-600">{user.phone}</td>
                                        <td className="p-3 text-center">
                                            <button
                                                onClick={() => {
                                                    router.push(`/human-resource/staffs/${user.id}`);
                                                    setOpen(false);
                                                }}
                                                className="inline-flex items-center justify-center p-2 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 transition-colors"
                                                title="View Staff Details"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {members.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No members found in this department.
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default DepartmentMembersModal;
