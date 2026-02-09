"use client"
import { ORDER_API } from "@/api/api";
import { OrderInterface } from "@/hooks/orders/useOrders";
import { RootState } from "@/redux/rootReducer";
import { Dispatch, SetStateAction, useState } from "react";
import { useSelector } from "react-redux";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "../ui/alert-dialog";
import Swal from "sweetalert2";
import useCheckPermission from "@/hooks/useCheckPermission";
import { Clock } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    const date = d.toLocaleDateString();
    const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return { date, time };
};
export default function InvoiceDateUpdate({
    order,
    setData,
}: {
    order: OrderInterface;
    setData: Dispatch<SetStateAction<OrderInterface[] | null>>;
}) {
    const [open, setOpen] = useState(false);
    const [dateInput, setDateInput] = useState(
        new Date(order.order_date).toISOString().split("T")[0]
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { token } = useSelector((state: RootState) => state.user);

    const { date } = formatDateTime(order.order_date);

    const onSubmit = async () => {
        setLoading(true);
        try {
            const response = await fetch(ORDER_API + `/${order.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    order_date: dateInput,
                    status: order.status,
                }),
            });

            const result = await response.json();
            if (result.success) {
                setData((prev) =>
                    (prev || []).map((o) =>
                        o.id === order.id
                            ? {
                                ...o,
                                order_date: result.data.order_date,
                            }
                            : o
                    )
                );
                Swal.fire({
                    title: "Success",
                    text: "Date updated successfully",
                    icon: "success",
                });
                setOpen(false);
            } else {
                setError(result.message);
            }
        } catch (error) {
            console.log(error);
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };
    const { checkAccess } = useCheckPermission()
    return (
        <div className="px-6 py-4 whitespace-nowrap">
            <div className="text-sm text-gray-900 font-medium flex items-center gap-2">
                {date}
                {["pending", "approved"].includes(order.status) && checkAccess("order.update") && <Button
                    variant="primary"
                    size="icon"
                    className="h-5 w-5 text-white hover:bg-orange-50 ml-1 cursor-pointer"
                    onClick={() => setOpen(true)}
                >
                    <Clock className="w-3 h-3" />
                </Button>}
            </div>

            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogContent className="border-orange-300">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-orange-700">
                            Update Order Date
                        </AlertDialogTitle>
                    </AlertDialogHeader>

                    <div className="space-y-2">
                        <p className="text-sm text-gray-600">Select a new date.</p>
                        <Input
                            type="date"
                            value={dateInput}
                            onChange={(e) => setDateInput(e.target.value)}
                            className="border-orange-300 focus-visible:ring-orange-500"
                        />
                    </div>
                    {error && (
                        <p className="text-red-500">{error || "Something went wrong"}</p>
                    )}
                    <AlertDialogFooter className="mt-4">
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <Button
                            disabled={loading}
                            className="bg-orange-600 hover:bg-orange-700 text-white"
                            onClick={onSubmit}
                        >
                            {loading ? "Updating..." : "Update"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
