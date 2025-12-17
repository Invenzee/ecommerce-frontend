"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Search, Filter, Download, Trash2, Bell } from "lucide-react";
import OrdersTable, { Order } from "@/components/admin/orders/OrdersTable";
import OrderFormModa from "@/components/admin/orders/OrderFormModal";
import OrderViewModal from "@/components/admin/orders/OrderViewModal";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "@/lib/api";
import OrderFormModal from "@/components/admin/orders/OrderFormModal";
import { useSocket } from "@/contexts/socket-context";
import { toast } from "sonner";

export default function OrdersPage() {
    const { data, isLoading, refetch } = useQuery({
        queryKey: ['orders'],
        queryFn: orderApi.getAllOrders,
        refetchInterval: 30000,
    })

    const orders = data?.orders || [];


    const [searchQuery, setSearchQuery] = useState("");
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [formMode, setFormMode] = useState<"create" | "edit">("create");
    const { socket, isConnected } = useSocket()
    const [hasNewOrders, setHasNewOrders] = useState(false)
    const [notification, setNotification] = useState(null)
    const queryClient = useQueryClient()


    useEffect(() => {
        if (notification) {
            refetch();
            setHasNewOrders(true);
        }
    }, [notification, refetch]);

    useEffect(() => {
        if (!socket || !isConnected) return;

        // Join admin room
        socket.emit("joinAdmin");

        // Listen for new order notifications
        socket.on("new_order", (data) => {
            console.log("New order notification:", data);

            // Set notification state
            setNotification(data);
            setHasNewOrders(true);

            // Show toast notification
            toast.success(`New Order! ${data.customerName} placed an order.`, {
                action: {
                    label: "View",
                    onClick: () => {
                        queryClient.invalidateQueries({ queryKey: ['orders'] });
                    }
                }
            });
        });

        // Cleanup
        return () => {
            socket.off("new_order");
        };
    }, [socket, isConnected]);

    const filteredOrders = orders.filter(
        (o: Order) =>
            o._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            o.shippingAddress.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            o.orderStatus.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleView = (order: Order) => {
        setSelectedOrder(order);
        setIsViewOpen(true);
    };

    const handleEdit = (order: Order) => {
        setSelectedOrder(order);
        setFormMode("edit");
        setIsFormOpen(true);
    };

    const handleDelete = (order: Order) => {
        setSelectedOrder(order);
        setIsDeleteOpen(true);
    };

    const confirmDelete = () => {
        if (selectedOrder) {
            // TODO: Call API to delete order
            setSelectedIds(selectedIds.filter((id) => id !== selectedOrder._id));
            setIsDeleteOpen(false);
            setSelectedOrder(null);
        }
    };

    const handleCreate = () => {
        setSelectedOrder(null);
        setFormMode("create");
        setIsFormOpen(true);
    };

    const handleSaveOrder = (data: any) => {
        // TODO: Implement API calls for create/update
        console.log("Save order:", data);
    };

    const handleBulkDelete = () => {
        if (selectedIds.length > 0) {
            // TODO: Call API to delete multiple orders
            setSelectedIds([]);
        }
    };

    // Stats calculations
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o: Order) => o.orderStatus === "pending").length;
    const completedOrders = orders.filter((o: Order) => o.orderStatus === "delivered").length;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
                    <p className="text-gray-600 mt-1">Manage all customer orders</p>
                </div>
                <div className="flex items-center gap-4">
                    {hasNewOrders && (
                        <div className="relative">
                            <Bell className="w-6 h-6 text-primary" />
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                        </div>
                    )}
                    <Button onClick={handleCreate} className="bg-primary hover:bg-primary/90 gap-2">
                        <Plus className="w-4 h-4" />
                        Add Order
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalOrders}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Pending Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{pendingOrders}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Completed Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{completedOrders}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Table Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Order List</CardTitle>
                        <div className="flex items-center gap-3">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search orders..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 w-64"
                                />
                            </div>
                            {selectedIds.length > 0 && (
                                <Button variant="destructive" size="sm" className="gap-2" onClick={handleBulkDelete}>
                                    <Trash2 className="w-4 h-4" />
                                    Delete ({selectedIds.length})
                                </Button>
                            )}
                            <Button variant="outline" size="sm" className="gap-2">
                                <Filter className="w-4 h-4" />
                                Filter
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2">
                                <Download className="w-4 h-4" />
                                Export
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <OrdersTable
                        orders={filteredOrders}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        selectedIds={selectedIds}
                        onSelectionChange={setSelectedIds}
                    />
                </CardContent>
            </Card>

            {/* View Modal */}
            <OrderViewModal isOpen={isViewOpen} onClose={() => setIsViewOpen(false)} order={selectedOrder} />

            {/* Form Modal */}
            <OrderFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveOrder}
                initialData={selectedOrder || undefined}
                mode={formMode}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. It will permanently delete order{' '}
                            <span className="font-semibold">#{selectedOrder?._id.slice(-8).toUpperCase()}</span>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete Order
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
