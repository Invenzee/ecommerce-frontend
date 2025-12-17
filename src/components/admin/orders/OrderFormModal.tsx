"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Package,
    Truck,
    CheckCircle,
    Clock,
    XCircle,
    User,
    Phone,
    MapPin,
    CreditCard,
    Calendar,
    ShoppingBag,
    ArrowRight
} from "lucide-react";
import { Order } from "@/components/admin/orders/OrdersTable";
import { orderApi } from "@/lib/api";
import { toast } from "sonner";
import { QueryClient, useQueryClient } from "@tanstack/react-query";

type OrderFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: Order | null;
    mode: "create" | "edit";
};

export default function OrderFormModal({
    isOpen,
    onClose,
    initialData,
}: OrderFormModalProps) {
    const [orderStatus, setOrderStatus] = useState<any>(initialData?.orderStatus);
    const [paymentStatus, setPaymentStatus] = useState<any>(initialData?.paymentStatus);
    const { mutate, isPending } = orderApi.updateOrderStatus()
    const { mutate: paymentMutate } = orderApi.updateOrderPaymentStatus()
    const queryClient = useQueryClient()

    if (!initialData) return null;

    const handleUpdateOrder = () => {
        mutate(
            {
                id: initialData._id,
                status: orderStatus!
            },
            {
                onSuccess: () => {
                    toast.success("Order Status Updated")
                    queryClient.invalidateQueries({ queryKey: ["orders"] })
                },
                onError: () => {
                    toast.error("Failed to update status")
                    queryClient.invalidateQueries({ queryKey: ["orders"] })
                }
            }
        );
        paymentMutate(
            {
                id: initialData._id,
                status: paymentStatus!
            },
            {
                onSuccess: () => toast.success("Order payment status update"),
                onError: () => toast.success("Failed to payment status update")
            }
        )
    }

    const statusSteps = [
        { label: "Order Placed", status: "processing", icon: Package, color: "text-blue-500" },
        { label: "Processing", status: "processing", icon: Clock, color: "text-yellow-500" },
        { label: "Shipped", status: "shipped", icon: Truck, color: "text-purple-500" },
        { label: "Delivered", status: "delivered", icon: CheckCircle, color: "text-green-500" },
    ];

    const getCurrentStepIndex = () => {
        const statusMap: Record<string, number> = {
            "processing": 1,
            "shipped": 2,
            "delivered": 3,
            "cancelled": -1
        };
        return statusMap[orderStatus] || 1;
    };

    const currentStep = getCurrentStepIndex();

    const getPaymentStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            "pending": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
            "paid": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
            "failed": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
            "refunded": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
        };
        return colors[status] || colors["pending"];
    };

    const getOrderStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            "processing": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
            "shipped": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
            "delivered": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
            "cancelled": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
        };
        return colors[status] || colors["pending"];
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" style={{ maxWidth: "1100px" }}>
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle className="text-2xl">Order Details</DialogTitle>
                            <p className="text-sm text-muted-foreground mt-1">
                                Order #{initialData._id.slice(-8).toUpperCase()}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Badge className={getOrderStatusColor(orderStatus) + " capitalize"}>
                                {orderStatus}
                            </Badge>
                            <Badge className={getPaymentStatusColor(paymentStatus) + " capitalize"}>
                                {paymentStatus}
                            </Badge>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                    {/* Animated Timeline */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 p-6 rounded-lg border border-blue-200 dark:border-blue-800">
                        <h3 className="font-semibold mb-6 flex items-center gap-2">
                            <Truck className="w-5 h-5 text-primary" />
                            Order Timeline
                        </h3>
                        <div className="relative">
                            {/* Progress Line */}
                            <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700 rounded-full">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000 ease-out"
                                    style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
                                />
                            </div>

                            {/* Timeline Steps */}
                            <div className="grid grid-cols-4 gap-4 relative">
                                {statusSteps.map((step, index) => {
                                    const isCompleted = index <= currentStep;
                                    const isCurrent = index === currentStep;
                                    const Icon = step.icon;

                                    return (
                                        <div key={index} className="flex flex-col items-center">
                                            <div className={`
                                                relative z-10 w-12 h-12 rounded-full flex items-center justify-center
                                                transition-all duration-500 ease-out
                                                ${isCompleted
                                                    ? 'bg-gradient-to-br from-blue-500 to-purple-500 scale-110 shadow-lg'
                                                    : 'bg-gray-200 dark:bg-gray-700'}
                                                ${isCurrent ? 'ring-4 ring-blue-300 dark:ring-blue-700 animate-pulse' : ''}
                                            `}>
                                                <Icon className={`w-6 h-6 ${isCompleted ? 'text-white' : 'text-gray-400'}`} />
                                            </div>
                                            <p className={`mt-2 text-xs font-medium text-center transition-colors ${isCompleted ? 'text-foreground' : 'text-muted-foreground'
                                                }`}>
                                                {step.label}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Status Update Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <Package className="w-4 h-4 text-primary" />
                                Update Order Status
                            </label>
                            <Select value={orderStatus} onValueChange={setOrderStatus} disabled={orderStatus === "delivered" || orderStatus === "cancelled"}>
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="processing">Processing</SelectItem>
                                    <SelectItem value="shipped">Shipped</SelectItem>
                                    <SelectItem value="delivered">Delivered</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-3">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <CreditCard className="w-4 h-4 text-primary" />
                                Update Payment Status
                            </label>
                            <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                    <SelectItem value="refunded">Refunded</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <Separator />

                    {/* Order Information Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Customer Info */}
                        <div className="space-y-4">
                            <h3 className="font-semibold flex items-center gap-2">
                                <User className="w-5 h-5 text-primary" />
                                Customer Information
                            </h3>
                            <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
                                <div className="flex items-start gap-3">
                                    <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Name</p>
                                        <p className="font-medium">{initialData.shippingAddress.fullName}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Phone className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Phone</p>
                                        <p className="font-medium">{initialData.shippingAddress.phone}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Address</p>
                                        <p className="font-medium">
                                            {initialData.shippingAddress.city}, {initialData.shippingAddress.state}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Postal Code: {initialData.shippingAddress.postalCode}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Order Info */}
                        <div className="space-y-4">
                            <h3 className="font-semibold flex items-center gap-2">
                                <ShoppingBag className="w-5 h-5 text-primary" />
                                Order Information
                            </h3>
                            <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
                                <div className="flex items-start gap-3">
                                    <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Order Date</p>
                                        <p className="font-medium">
                                            {new Date(initialData.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CreditCard className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Payment Method</p>
                                        <p className="font-medium uppercase">{initialData.paymentMethod}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Package className="w-4 h-4 text-muted-foreground mt-0.5" />
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Amount</p>
                                        <p className="font-bold text-xl text-primary">
                                            Rs {initialData.totalAmount.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Items */}
                    <div>
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5 text-primary" />
                            Order Items ({initialData.orderItems.length})
                        </h3>
                        <div className="space-y-3">
                            {initialData.orderItems.map((item: any, index: number) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-4 p-4 bg-gradient-to-r from-muted/30 to-muted/10 rounded-lg border border-border/50 hover:border-primary/50 transition-all duration-300"
                                >
                                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-white flex-shrink-0">
                                        <img
                                            src={item.productId?.images?.[0] || "/placeholder.png"}
                                            alt={item.productId?.name || "Product"}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium truncate">{item.productId?.name || "Unknown Product"}</h4>
                                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                            <span>Qty: {item.qty}</span>
                                            <span>•</span>
                                            <span>Rs {item.price.toLocaleString()} each</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-lg">Rs {(item.price * item.qty).toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                        <Button variant="outline" onClick={onClose}>
                            Close
                        </Button>
                        <Button
                            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                            onClick={handleUpdateOrder}
                        >
                            {isPending ? "Updating..." : "Update Order"}
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}