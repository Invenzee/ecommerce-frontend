"use client"

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, Package, Truck, Home, Receipt, Mail, Phone, MapPin, Calendar, CreditCard, ChevronRight, User, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import confetti from 'canvas-confetti';
import { useQuery } from "@tanstack/react-query";
import { orderApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

// Create a separate component that uses useSearchParams
function PaymentSuccessContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [showContent, setShowContent] = useState(false);

    // Get order details from URL params
    const id = searchParams.get('orderId');
    const { data: orderData, isLoading } = useQuery({
        queryKey: ["placedOrderDetails", id],
        queryFn: () => orderApi.getOrderSuccessDetail(id! as string),
        enabled: !!id
    });

    const orderDetails = orderData?.data;
    const shippingAddress = orderDetails?.shippingAddress;
    const orderItems = orderDetails?.orderItems || [];

    useEffect(() => {
        // Trigger confetti animation
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min: number, max: number) {
            return Math.random() * (max - min) + min;
        }

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);

            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
            });
            confetti({
                ...defaults,
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
            });
        }, 250);

        // Show content with delay for animation
        setTimeout(() => setShowContent(true), 100);

        return () => clearInterval(interval);
    }, []);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getOrderStatusBadge = (status: string) => {
        const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
            'processing': { variant: 'default', label: 'Processing' },
            'pending': { variant: 'secondary', label: 'Pending' },
            'completed': { variant: 'default', label: 'Completed' },
            'cancelled': { variant: 'destructive', label: 'Cancelled' },
            'shipped': { variant: 'default', label: 'Shipped' }
        };

        return statusConfig[status] || { variant: 'outline', label: status };
    };

    const getPaymentStatusBadge = (status: string) => {
        const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
            'paid': { variant: 'default', label: 'Paid' },
            'pending': { variant: 'secondary', label: 'Pending' },
            'failed': { variant: 'destructive', label: 'Failed' },
            'refunded': { variant: 'outline', label: 'Refunded' }
        };

        return statusConfig[status] || { variant: 'outline', label: status };
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950 dark:via-emerald-950 dark:to-teal-950">
                <div className="w-full mx-auto px-4 sm:px-8 py-12">
                    <div className="max-w-4xl mx-auto">
                        <Skeleton className="h-24 w-full mb-6" />
                        <Skeleton className="h-48 w-full mb-6" />
                        <Skeleton className="h-64 w-full mb-6" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950 dark:via-emerald-950 dark:to-teal-950">
            <div className="w-full mx-auto px-4 sm:px-8 py-12">
                <div className="max-w-4xl mx-auto">
                    {/* Success Animation */}
                    <div className={`text-center mb-8 transition-all duration-1000 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
                        <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 dark:bg-green-900 rounded-full mb-6 animate-bounce">
                            <div className="flex items-center justify-center w-20 h-20 bg-green-500 rounded-full">
                                <CheckCircle className="w-12 h-12 text-white" strokeWidth={3} />
                            </div>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-green-600 dark:text-green-400 mb-3">
                            Order Confirmed! 🎉
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Thank you for your purchase! Your order has been confirmed and will be processed shortly.
                        </p>
                    </div>

                    {/* Order Summary Card */}
                    <Card className={`mb-6 border-2 border-green-200 dark:border-green-800 shadow-xl transition-all duration-1000 delay-200 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        <CardContent className="p-8">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-foreground mb-1">Order Summary</h2>
                                    <p className="text-sm text-muted-foreground">Order ID: #{id}</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Placed on {formatDate(orderDetails?.createdAt || '')}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm">
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Confirmed
                                    </Badge>
                                    <Badge variant={getOrderStatusBadge(orderDetails?.orderStatus || '').variant}>
                                        {getOrderStatusBadge(orderDetails?.orderStatus || '').label}
                                    </Badge>
                                    <Badge variant={getPaymentStatusBadge(orderDetails?.paymentStatus || '').variant}>
                                        {getPaymentStatusBadge(orderDetails?.paymentStatus || '').label}
                                    </Badge>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                        <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Amount</p>
                                        <p className="text-lg font-bold text-foreground">Rs {orderDetails?.totalAmount?.toLocaleString()}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Paid via {orderDetails?.paymentMethod}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                        <ShoppingBag className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Items Ordered</p>
                                        <p className="text-lg font-bold text-foreground">
                                            {orderItems.length} {orderItems.length === 1 ? 'item' : 'items'}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Ready to ship
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg">
                                        <Package className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Delivery Estimate</p>
                                        <p className="text-lg font-bold text-foreground">3-5 Business Days</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Standard shipping
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <Separator className="my-6" />

                            {/* Order Items */}
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold mb-4">Order Items</h3>
                                <div className="space-y-4">
                                    {orderItems.map((item: any, index: number) => (
                                        <div key={index} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
                                            <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-medium text-foreground">{item.name}</h4>
                                                <div className="flex items-center justify-between mt-2">
                                                    <div className="flex items-center gap-4">
                                                        <span className="text-sm text-muted-foreground">
                                                            Qty: {item.qty}
                                                        </span>
                                                        <span className="text-sm text-muted-foreground">
                                                            Price: Rs {item.price?.toLocaleString()}
                                                        </span>
                                                    </div>
                                                    <div className="text-right">
                                                        {item.originalPrice && item.originalPrice > item.price && (
                                                            <p className="text-sm text-muted-foreground line-through">
                                                                Rs {item.originalPrice?.toLocaleString()}
                                                            </p>
                                                        )}
                                                        <p className="font-bold text-foreground">
                                                            Rs {(item.price * item.qty)?.toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <Separator className="my-6" />

                            {/* Order Total */}
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Amount</p>
                                    <p className="text-xs text-muted-foreground">Including all taxes</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-foreground">
                                        Rs {orderDetails?.totalAmount?.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Shipping Information & What's Next */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* Shipping Information */}
                        <Card className={`border-blue-200 dark:border-blue-800 shadow-xl transition-all duration-1000 delay-300 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="w-5 h-5" />
                                    Shipping Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {shippingAddress && (
                                    <div className="space-y-4">
                                        <div className="flex items-start gap-3">
                                            <User className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold text-foreground">{shippingAddress.fullName}</p>
                                                <p className="text-sm text-muted-foreground">Recipient</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold text-foreground">{shippingAddress.phone}</p>
                                                <p className="text-sm text-muted-foreground">Contact Number</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold text-foreground">
                                                    {shippingAddress.city}, {shippingAddress.state}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Postal Code: {shippingAddress.postalCode}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* What's Next */}
                        <Card className={`bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800 shadow-xl transition-all duration-1000 delay-400 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Truck className="w-5 h-5" />
                                    What's Next?
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-semibold text-foreground text-sm">Email Confirmation</h4>
                                            <p className="text-xs text-muted-foreground">
                                                We've sent the order confirmation to your email address
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-semibold text-foreground text-sm">Order Processing</h4>
                                            <p className="text-xs text-muted-foreground">
                                                Your order is being prepared for shipment. We'll notify you when it ships.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-semibold text-foreground text-sm">Need Help?</h4>
                                            <p className="text-xs text-muted-foreground">
                                                Contact our 24/7 support team for any questions about your order
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Action Buttons */}
                    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-1000 delay-500 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        <Button
                            size="lg"
                            variant="outline"
                            className="w-full h-14 text-base"
                            onClick={() => router.push('/orders')}
                        >
                            <Receipt className="w-5 h-5 mr-2" />
                            View Order Details
                            <ChevronRight className="w-5 h-5 ml-2" />
                        </Button>
                        <Button
                            size="lg"
                            className="w-full h-14 text-base bg-primary hover:bg-primary/90"
                            onClick={() => router.push('/')}
                        >
                            <Home className="w-5 h-5 mr-2" />
                            Continue Shopping
                        </Button>
                    </div>

                    {/* Thank You Message */}
                    <div className={`text-center mt-8 transition-all duration-1000 delay-600 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
                        <p className="text-sm text-muted-foreground">
                            Thank you for shopping with us! We appreciate your business. 💚
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                            A confirmation email has been sent to your registered email address.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Main component with Suspense boundary
export default function PaymentSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950 dark:via-emerald-950 dark:to-teal-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 dark:bg-green-900 rounded-full mb-6 animate-pulse">
                        <div className="flex items-center justify-center w-20 h-20 bg-green-200 dark:bg-green-800 rounded-full"></div>
                    </div>
                    <Skeleton className="h-10 w-64 mx-auto mb-4" />
                    <Skeleton className="h-6 w-96 mx-auto" />
                </div>
            </div>
        }>
            <PaymentSuccessContent />
        </Suspense>
    );
}