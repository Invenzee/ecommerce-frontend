"use client";

import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

export type Order = {
    _id: string;
    shippingAddress: {
        fullName: string;
        phone: string;
        city: string;
        state: string;
        postalCode: string;
    };
    userId: string | null;
    guestId?: string;
    orderItems: Array<{
        productId: any;
        qty: number;
        price: number;
        _id: string;
    }>;
    paymentMethod: string;
    paymentStatus: string;
    orderStatus: string;
    totalAmount: number;
    createdAt: string;
    updatedAt: string;
};

type OrdersTableProps = {
    orders: Order[];
    onView: (order: Order) => void;
    onEdit: (order: Order) => void;
    onDelete: (order: Order) => void;
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
};

export default function OrdersTable({
    orders,
    onView,
    onEdit,
    onDelete,
    selectedIds,
    onSelectionChange,
}: OrdersTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const totalPages = Math.ceil(orders.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const currentOrders = orders.slice(startIdx, endIdx);

    const isAllSelected =
        currentOrders.length > 0 && currentOrders.every((o) => selectedIds.includes(o._id));

    const toggleAll = () => {
        if (isAllSelected) {
            onSelectionChange(
                selectedIds.filter((id) => !currentOrders.find((o) => o._id === id))
            );
        } else {
            const newIds = currentOrders.map((o) => o._id);
            onSelectionChange([...new Set([...selectedIds, ...newIds])]);
        }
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

    const getPaymentStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            "pending": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
            "paid": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
            "failed": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
            "refunded": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
        };
        return colors[status] || colors["pending"];
    };

    const toggleRow = (id: string) => {
        if (selectedIds.includes(id)) {
            onSelectionChange(selectedIds.filter((sid) => sid !== id));
        } else {
            onSelectionChange([...selectedIds, id]);
        }
    };

    return (
        <div className="space-y-4">
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12">
                                <Checkbox checked={isAllSelected} onCheckedChange={toggleAll} />
                            </TableHead>
                            <TableHead>#</TableHead>
                            <TableHead>Order #</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Order Status</TableHead>
                            <TableHead>Payment Status</TableHead>
                            <TableHead>Total (Rs.)</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {currentOrders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                                    No orders found
                                </TableCell>
                            </TableRow>
                        ) : (
                            currentOrders.map((order, idx) => (
                                <TableRow key={order._id}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(order._id)}
                                            onCheckedChange={() => toggleRow(order._id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{startIdx + idx + 1}</TableCell>
                                    <TableCell>#{order._id.slice(-8).toUpperCase()}</TableCell>
                                    <TableCell>{order.shippingAddress.fullName}</TableCell>
                                    <TableCell>
                                        <Badge className={`${getOrderStatusColor(order.orderStatus)} capitalize`}>
                                            {order.orderStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={`${getPaymentStatusColor(order.paymentStatus)} capitalize`}>
                                            {order.paymentStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>Rs {order.totalAmount.toLocaleString()}</TableCell>
                                    <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button variant="ghost" size="sm" onClick={() => onView(order)} className="h-8 w-8 p-0">
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => onEdit(order)} className="h-8 w-8 p-0">
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => onDelete(order)} className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Showing {startIdx + 1} to {Math.min(endIdx, orders.length)} of {orders.length} orders
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="gap-1">
                            <ChevronLeft className="w-4 h-4" /> Previous
                        </Button>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <Button key={page} variant={currentPage === page ? "default" : "outline"} size="sm" onClick={() => setCurrentPage(page)} className="w-8 h-8 p-0">
                                    {page}
                                </Button>
                            ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="gap-1">
                            Next <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
