"use client"

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { XCircle, AlertTriangle, Home, RefreshCw, Mail, Phone, CreditCard, Calendar, ChevronRight, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

function PaymentFailedContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [showContent, setShowContent] = useState(false);
    const [shakeAnimation, setShakeAnimation] = useState(false);

    // Get order details from URL params
    const orderId = searchParams.get('order_id') || 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const amount = searchParams.get('amount') || '0';
    const error = searchParams.get('error') || 'Payment could not be processed';
    const sessionId = searchParams.get('session_id');

    useEffect(() => {
        // Trigger shake animation for error icon
        setTimeout(() => {
            setShakeAnimation(true);
            setTimeout(() => setShakeAnimation(false), 500);
        }, 100);

        // Show content with delay for animation
        setTimeout(() => setShowContent(true), 100);
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-rose-50 to-orange-50 dark:from-red-950 dark:via-rose-950 dark:to-orange-950">
            <div className="w-full mx-auto px-4 sm:px-8 py-12">
                <div className="max-w-4xl mx-auto">
                    {/* Failure Animation */}
                    <div className={`text-center mb-8 transition-all duration-1000 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
                        <div className={`inline-flex items-center justify-center w-24 h-24 bg-red-100 dark:bg-red-900 rounded-full mb-6 ${shakeAnimation ? 'animate-bounce' : ''}`}>
                            <div className="flex items-center justify-center w-20 h-20 bg-red-500 rounded-full">
                                <XCircle className="w-12 h-12 text-white" strokeWidth={3} />
                            </div>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-red-600 dark:text-red-400 mb-3">
                            Payment Failed 😔
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Unfortunately, your payment could not be processed. Please try again or contact support if the issue persists.
                        </p>
                    </div>

                    {/* Error Details Card */}
                    <Card className={`mb-6 border-2 border-red-200 dark:border-red-800 shadow-xl transition-all duration-1000 delay-200 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        <CardContent className="p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-foreground mb-1">Payment Failed</h2>
                                    <p className="text-sm text-muted-foreground">Order ID: #{orderId}</p>
                                </div>
                                <Badge className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 text-sm">
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Failed
                                </Badge>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                        <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Attempted Amount</p>
                                        <p className="text-lg font-bold text-foreground">Rs {Number(amount).toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                        <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Attempted Date</p>
                                        <p className="text-lg font-bold text-foreground">
                                            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="flex items-center justify-center w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg">
                                        <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Status</p>
                                        <p className="text-lg font-bold text-foreground">Payment Declined</p>
                                    </div>
                                </div>
                            </div>

                            {/* Error Message */}
                            <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg mb-4">
                                <div className="flex items-start gap-3">
                                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-semibold text-red-900 dark:text-red-100 text-sm mb-1">Error Details</h4>
                                        <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                                    </div>
                                </div>
                            </div>

                            {sessionId && (
                                <div className="p-4 bg-muted/50 rounded-lg">
                                    <p className="text-xs text-muted-foreground">Session ID</p>
                                    <p className="text-sm font-mono text-foreground break-all">{sessionId}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-1000 delay-500 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                        <Button
                            size="lg"
                            className="w-full h-14 text-base bg-red-600 hover:bg-red-700 text-white"
                            onClick={() => router.push('/checkout')}
                        >
                            <RefreshCw className="w-5 h-5 mr-2" />
                            Try Payment Again
                            <ChevronRight className="w-5 h-5 ml-2" />
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="w-full h-14 text-base"
                            onClick={() => router.push('/')}
                        >
                            <Home className="w-5 h-5 mr-2" />
                            Return to Home
                        </Button>
                    </div>

                    {/* Reassurance Message */}
                    <div className={`text-center mt-8 transition-all duration-1000 delay-700 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
                        <p className="text-sm text-muted-foreground">
                            Don't worry! No amount was deducted from your account. Your items are still in your cart. 🛒
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function PaymentFailedPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-red-50 via-rose-50 to-pink-50 dark:from-red-950 dark:via-rose-950 dark:to-pink-950 flex items-center justify-center">
                <div className="max-w-md w-full p-4">
                    <Skeleton className="h-64 w-full rounded-lg" />
                </div>
            </div>
        }>
            <PaymentFailedContent />
        </Suspense>
    );
}