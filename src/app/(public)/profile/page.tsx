"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    User, Package, History, Mail, Phone, MapPin, Calendar,
    Edit2, Save, X, Truck, CheckCircle, Clock, Star,
    ShoppingBag, CreditCard
} from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi, userApi } from "@/lib/api";
import { useSocket } from "@/contexts/socket-context";


export default function ProfilePage() {
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState();
    const { socket } = useSocket(); // Get socket instance
    const queryClient = useQueryClient(); // Get query client

    const { data, isPending } = useQuery({
        queryKey: ['profileData'],
        queryFn: userApi.getProfile
    })

    const { data: pendingOrders, isPending: pendingOrdersLoading } = useQuery({
        queryKey: ['pendingOrders'],
        queryFn: orderApi.getPendingOrders
    })

    const { data: deliveredOrders, isPending: DeliveredOrdersLoading } = useQuery({
        queryKey: ['deliveredOrders'],
        queryFn: orderApi.getDeliveredOrders
    })

    console.log("deliveryed Orders", deliveredOrders?.data)

    // ==================== SOCKET LISTENERS ====================
    useEffect(() => {
        if (!socket) return;

        // Join user's personal room
        const userId = localStorage.getItem("user_id");
        if (userId) {
            console.log("🟢 Joining user room:", userId);
            socket.emit("joinUser", userId);
        }

        // Listen for order status updates
        socket.on("order_status_update", (data: any) => {
            console.log("📦 Order status update received:", data);

            // Show notification
            toast.success(`Order #${data.orderId.slice(-6)} is now ${data.newStatus}`, {
                description: `Your order status has been updated to ${data.newStatus}`,
                duration: 5000,
            });

            // Invalidate and refetch orders queries
            queryClient.invalidateQueries({ queryKey: ['pendingOrders'] });
            queryClient.invalidateQueries({ queryKey: ['deliveredOrders'] });

            // Optional: Show specific order update
            updateOrderInUI(data.orderId, data.newStatus);
        });

        // Listen for payment status updates
        socket.on("payment_status_update", (datdata: any) => {
            console.log("💳 Payment status update received:", data);

            toast.info(`Payment status updated for Order #${data.orderId.slice(-6)}: ${data.newStatus}`, {
                duration: 4000,
            });

            // Refetch orders
            queryClient.invalidateQueries({ queryKey: ['pendingOrders'] });
            queryClient.invalidateQueries({ queryKey: ['deliveredOrders'] });
        });

        // Listen for new order notifications (if admin creates order for user)
        socket.on("new_order", (data: any) => {
            console.log("🆕 New order notification:", data);

            toast.success(`New order created: #${data.orderId.slice(-6)}`, {
                description: `Order status: ${data.orderStatus}`,
                duration: 4000,
            });

            // Refetch orders
            queryClient.invalidateQueries({ queryKey: ['pendingOrders'] });
        });

        // Cleanup listeners on unmount
        return () => {
            socket.off("order_status_update");
            socket.off("payment_status_update");
            socket.off("new_order");
        };
    }, [socket, queryClient]);

    // Function to update order in UI (optional)
    const updateOrderInUI = (orderId: string, newStatus: string) => {
        console.log(`Updating order ${orderId} to status: ${newStatus}`);
        // You can update local state here if needed
    };

    const handleSaveProfile = () => {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
    };

    const getStatusConfig = (status: string) => {
        const configs: Record<string, { color: string; icon: any; label: string }> = {
            'order placed': {
                color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                icon: <Clock className="w-3 h-3" />,
                label: 'Order Placed'
            },
            pending: {
                color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                icon: <Clock className="w-3 h-3" />,
                label: 'Pending'
            },
            processing: {
                color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
                icon: <Package className="w-3 h-3" />,
                label: 'Processing'
            },
            shipped: {
                color: 'bg-purple-100 text-purple-800 border-purple-200',
                icon: <Truck className="w-3 h-3" />,
                label: 'Shipped'
            },
            delivered: {
                color: 'bg-green-100 text-green-800 border-green-200',
                icon: <CheckCircle className="w-3 h-3" />,
                label: 'Delivered'
            },
            cancelled: {
                color: 'bg-red-100 text-red-800 border-red-200',
                icon: <X className="w-3 h-3" />,
                label: 'Cancelled'
            },
        };
        return configs[status.toLowerCase()] || configs.pending;
    };

    const getOrderProgress = (status: string) => {
        const stages = ['order placed', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        return stages.indexOf(status.toLowerCase());
    };

    const { data: realTimePendingOrders, refetch: refetchPending } = useQuery({
        queryKey: ['pendingOrders'],
        queryFn: orderApi.getPendingOrders,
        refetchInterval: 30000, // Auto-refresh every 30 seconds
    });

    const { data: realTimeDeliveredOrders, refetch: refetchDelivered } = useQuery({
        queryKey: ['deliveredOrders'],
        queryFn: orderApi.getDeliveredOrders,
        refetchInterval: 30000, // Auto-refresh every 30 seconds
    });


    return (
        <div className="min-h-screen bg-gray-50 py-6 px-4">
            <div className="container mx-auto max-w-6xl">
                {/* Header */}
                <div className="mb-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
                        <p className="text-gray-600 text-sm mt-1">Manage your profile and track your orders</p>
                    </div>
                    {socket && (
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${socket.connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                            <span className="text-xs text-gray-600">
                                {socket.connected ? 'Connected' : 'Disconnected'}
                            </span>
                        </div>
                    )}
                </div>

                {/* Main Card */}
                <Card className="shadow-sm">
                    <Tabs defaultValue="profile" className="w-full">
                        <TabsList className="w-full grid grid-cols-3 h-auto p-1">
                            <TabsTrigger value="profile" className="gap-2 py-2.5">
                                <User className="w-4 h-4" />
                                <span className="hidden sm:inline text-sm">Profile</span>
                            </TabsTrigger>
                            <TabsTrigger value="orders" className="gap-2 py-2.5">
                                <Package className="w-4 h-4" />
                                <span className="hidden sm:inline text-sm">Track Orders</span>
                                {data?.data.length > 0 && (
                                    <Badge className="ml-1 h-5 px-1.5 text-xs">{data?.data.length}</Badge>
                                )}
                            </TabsTrigger>
                            <TabsTrigger value="history" className="gap-2 py-2.5">
                                <History className="w-4 h-4" />
                                <span className="hidden sm:inline text-sm">History</span>
                            </TabsTrigger>
                        </TabsList>

                        {/* Profile Content */}
                        <TabsContent value="profile" className="p-4 md:p-6 space-y-4">
                            {
                                isPending ? (
                                    <div className="text-center">
                                        <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                                        <p className="mt-4 text-gray-600">Loading...</p>
                                    </div>
                                ) : (
                                    <div>

                                        {/* Profile Header */}
                                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 bg-indigo-50 rounded-lg">
                                            <div className="relative">
                                                <div className="w-20 h-20 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
                                                    {data?.data.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                                                    <CheckCircle className="w-3 h-3 text-white" />
                                                </div>
                                            </div>
                                            <div className="flex-1 text-center sm:text-left">
                                                <h2 className="text-xl font-bold text-gray-900">{data?.data.name}</h2>
                                                <p className="text-gray-600 text-sm">{data?.data.email}</p>
                                                <Badge className="mt-2 bg-green-100 text-green-700 hover:bg-green-100 text-xs">Verified</Badge>
                                            </div>
                                            {!isEditing ? (
                                                <Button onClick={() => setIsEditing(true)} size="sm" className="gap-2">
                                                    <Edit2 className="w-3 h-3" />
                                                    Edit
                                                </Button>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <Button onClick={handleSaveProfile} size="sm" className="gap-2">
                                                        <Save className="w-3 h-3" />
                                                        Save
                                                    </Button>
                                                    <Button onClick={() => setIsEditing(false)} variant="outline" size="sm">
                                                        <X className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Personal Information */}
                                        <Card>
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-base flex items-center gap-2">
                                                    <User className="w-4 h-4 text-indigo-600" />
                                                    Personal Information
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="name" className="text-xs font-medium">Full Name</Label>
                                                        {isEditing ? (
                                                            <Input
                                                                id="name"
                                                                value={data?.data.name}
                                                                onChange={(e) => setProfileData({ ...data?.data, name: e.target.value })}
                                                                className="h-9"
                                                            />
                                                        ) : (
                                                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                                                                <User className="w-3 h-3 text-gray-500" />
                                                                <span>{data?.data.name}</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <Label className="text-xs font-medium">Email Address</Label>
                                                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                                                            <Mail className="w-3 h-3 text-gray-500" />
                                                            <span>{data?.data.email}</span>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="phone" className="text-xs font-medium">Phone Number</Label>
                                                        {isEditing ? (
                                                            <Input
                                                                id="phone"
                                                                value={data?.data.phone}
                                                                onChange={(e) => setProfileData({ ...data?.data, phone: e.target.value })}
                                                                className="h-9"
                                                            />
                                                        ) : (
                                                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                                                                <Phone className="w-3 h-3 text-gray-500" />
                                                                <span>{data?.data.phone}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="address" className="text-xs font-medium">Address</Label>
                                                        {isEditing ? (
                                                            <Input
                                                                id="address"
                                                                value={data?.data.address}
                                                                onChange={(e) => setProfileData({ ...data?.data, address: e.target.value })}
                                                                className="h-9"
                                                            />
                                                        ) : (
                                                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                                                                <MapPin className="w-3 h-3 text-gray-500" />
                                                                <span>{data?.data.address}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                    </div>
                                )
                            }
                        </TabsContent>

                        {/* Track Orders Content */}
                        <TabsContent value="orders" className="p-4 md:p-6 space-y-4">
                            {pendingOrders?.data.length === 0 ? (
                                <div className="text-center py-12">
                                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">No Active Orders</h3>
                                    <p className="text-gray-600 text-sm mb-4">You don't have any orders in progress</p>
                                    <Button size="sm">
                                        <ShoppingBag className="w-4 h-4 mr-2" />
                                        Start Shopping
                                    </Button>
                                </div>
                            ) : (
                                pendingOrders?.data.map((order: any) => {
                                    const statusConfig = getStatusConfig(order.orderStatus);
                                    const progress = getOrderProgress(order.orderStatus);

                                    return (
                                        <Card key={order._id}>
                                            <CardHeader className="pb-3">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                    <div>
                                                        <CardTitle className="text-base">Order #{order._id.slice(-6).toUpperCase()}</CardTitle>
                                                        <CardDescription className="flex items-center gap-1 mt-1 text-xs">
                                                            <Calendar className="w-3 h-3" />
                                                            {new Date(order.createdAt).toLocaleDateString()}
                                                        </CardDescription>
                                                    </div>
                                                    <div className="flex flex-col gap-1.5">
                                                        <Badge className={`${statusConfig.color} border px-2 py-1 gap-1.5 text-xs`}>
                                                            {statusConfig.icon}
                                                            {statusConfig.label}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                {/* Products */}
                                                <div className="space-y-2">
                                                    {order.orderItems.map((item: any, idx: number) => (
                                                        <div key={idx} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                                                            <img
                                                                src={item.productId.images[0]}
                                                                alt={item.productId.name}
                                                                className="w-14 h-14 object-cover rounded"
                                                            />
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="font-medium text-sm truncate">{item.productId.name}</h4>
                                                                <p className="text-xs text-gray-600">Qty: {item.qty}</p>
                                                            </div>
                                                            <p className="font-semibold text-sm">Rs {item.price.toLocaleString()}</p>
                                                        </div>
                                                    ))}
                                                </div>

                                                <Separator />

                                                {/* Order Progress */}
                                                <div className="bg-indigo-50 p-3 rounded-lg">
                                                    <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                                                        <Truck className="w-4 h-4 text-indigo-600" />
                                                        Order Tracking
                                                    </h4>
                                                    <div className="relative">
                                                        <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200">
                                                            <div
                                                                className="h-full bg-indigo-600 transition-all duration-500"
                                                                style={{ width: `${(progress / 3) * 100}%` }}
                                                            />
                                                        </div>

                                                        <div className="relative grid grid-cols-5 gap-1">
                                                            {["Order Placed", 'Pending', 'Processing', 'Shipped', 'Delivered'].map((step, idx) => (
                                                                <div key={step} className="flex flex-col items-center">
                                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-white ${progress >= idx ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
                                                                        }`}>
                                                                        {progress >= idx ? <CheckCircle className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-gray-400" />}
                                                                    </div>
                                                                    <span className="text-[10px] mt-1.5 text-center font-medium">{step}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                <Separator />

                                                {/* Order Details */}
                                                <div className="grid grid-cols-3 gap-2">
                                                    <div className="flex items-start gap-2 p-2 bg-gray-50 rounded text-xs">
                                                        <MapPin className="w-3 h-3 text-indigo-600 mt-0.5" />
                                                        <div>
                                                            <p className="font-medium">{order.shippingAddress.fullName}</p>
                                                            <p className="text-gray-600">{order.shippingAddress.city}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-2 p-2 bg-gray-50 rounded text-xs">
                                                        <CreditCard className="w-3 h-3 text-indigo-600 mt-0.5" />
                                                        <div>
                                                            <p className="font-medium">Payment Method</p>
                                                            <p className="text-gray-600 uppercase">{order.paymentMethod}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-start gap-2 p-2 bg-gray-50 rounded text-xs">
                                                        <CreditCard className="w-3 h-3 text-indigo-600 mt-0.5" />
                                                        <div>
                                                            <p className="font-medium">Payment Status</p>
                                                            <p className="text-gray-600 uppercase">{order.paymentStatus}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between p-3 bg-indigo-600 rounded-lg text-white">
                                                    <span className="font-medium text-sm">Total</span>
                                                    <span className="text-lg font-bold">Rs {order.totalAmount.toLocaleString()}</span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })
                            )}
                        </TabsContent>

                        {/* Order History Content */}
                        <TabsContent value="history" className="p-4 md:p-6 space-y-4">
                            {deliveredOrders?.data.length === 0 ? (
                                <div className="text-center py-12">
                                    <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">No Order History</h3>
                                    <p className="text-gray-600 text-sm">You don't have any completed orders yet</p>
                                </div>
                            ) : (
                                deliveredOrders?.data.map((order: any) => {
                                    const statusConfig = getStatusConfig(order.orderStatus);

                                    return (
                                        <Card key={order._id}>
                                            <CardHeader className="pb-3">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                    <div>
                                                        <CardTitle className="text-base">Order #{order._id.slice(-6).toUpperCase()}</CardTitle>
                                                        <CardDescription className="flex items-center gap-1 mt-1 text-xs">
                                                            <Calendar className="w-3 h-3" />
                                                            {new Date(order.createdAt).toLocaleDateString()}
                                                        </CardDescription>
                                                    </div>
                                                    <Badge className={`${statusConfig.color} border px-2 py-1 gap-1.5 text-xs`}>
                                                        {statusConfig.icon}
                                                        {statusConfig.label}
                                                    </Badge>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                {/* Products with Rating */}
                                                {order.orderItems.map((item: any, idx: number) => (
                                                    <div key={idx} className="flex flex-col sm:flex-row gap-3 p-2 bg-gray-50 rounded-lg">
                                                        <img
                                                            src={item.productId.images[0]}
                                                            alt={item.productId.name}
                                                            className="w-14 h-14 object-cover rounded"
                                                        />
                                                        <div className="flex-1 space-y-1.5">
                                                            <h4 className="font-medium text-sm">{item.productId.name}</h4>
                                                            <p className="text-xs text-gray-600">Qty: {item.qty}</p>
                                                        </div>
                                                        <p className="font-semibold text-sm">Rs {item.price.toLocaleString()}</p>
                                                    </div>
                                                ))}

                                                <Separator />

                                                <div className="flex items-center justify-between">
                                                    <div className="text-xs">
                                                        <p className="text-gray-600">Delivered to</p>
                                                        <p className="font-medium">{order.shippingAddress.fullName}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-xs text-gray-600">Total</p>
                                                        <p className="text-base font-bold">Rs {order.totalAmount.toLocaleString()}</p>
                                                    </div>
                                                </div>

                                                {order.orderStatus === 'delivered' && (
                                                    <Button className="w-full" size="sm">
                                                        <ShoppingBag className="w-3 h-3 mr-2" />
                                                        Reorder Items
                                                    </Button>
                                                )}
                                            </CardContent>
                                        </Card>
                                    );
                                })
                            )}
                        </TabsContent>
                    </Tabs>
                </Card>
            </div>
        </div>
    );
}
