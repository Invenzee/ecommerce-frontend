"use client"

import { useEffect, useState } from "react";
import { ShoppingCart, Trash2, Plus, Minus, Heart, ArrowRight, Truck, Shield, RotateCcw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const router = useRouter();
  const { userId, guestId, setUserId, setGuestId } = useCartStore();

  useEffect(() => {
    const u = localStorage.getItem("user_id");
    const g = localStorage.getItem("guest_id");

    if (u) {
      localStorage.removeItem("guest_id");
      setUserId(u);
    } else {
      if (!g) {
        const newGuest = Date.now().toString();
        localStorage.setItem("guest_id", newGuest);
        setGuestId(newGuest);
      } else {
        setGuestId(g);
      }
    }
  }, []);


  const activeId = userId || guestId;
  const { data, isLoading } = useQuery({
    queryKey: ["cart", activeId],
    queryFn: () => cartApi.getCart({ id: activeId! }),
    enabled: !!activeId,
  });
  const { mutate: deleteCart } = cartApi.deleteCart()
  const { mutate: updateCart } = cartApi.updateCart()
  const queryClient = useQueryClient()

  const cartItems = data?.data?.products || []

  const updateQuantity = (id: string, newQuantity: number) => {
    const payload = {
      id: userId || guestId || "",
      productId: id,
      qty: newQuantity,
    }
    updateCart(payload, {
      onSuccess: () => {
        toast.success("Quantity updated")
        queryClient.invalidateQueries({ queryKey: ["cart"] })
      },
      onError: () => {
        toast.error("Failed to update quantity")
      }
    })
  };

  const removeItem = (productId: string) => {
    const payload = {
      id: userId || guestId || "",
      productId: productId,
    }
    deleteCart(payload, {
      onSuccess: () => {
        toast.success("Item removed from cart")
        queryClient.invalidateQueries({ queryKey: ["cart"] })
      },
      onError: () => {
        toast.error("Failed to remove item from cart")
      }
    })
  };

  // Calculate totals based on API data
  const subtotal = cartItems.reduce((sum: number, item: any) => {
    const price = item.productId.salePrice || item.productId.price
    return sum + (price * item.qty)
  }, 0)

  const discount = cartItems.reduce((sum: number, item: any) => {
    if (item.productId.salePrice) {
      return sum + ((item.productId.price - item.productId.salePrice) * item.qty)
    }
    return sum
  }, 0)

  const shipping = subtotal > 999 ? 0 : 99;
  const tax = subtotal * 0.18;
  const total = subtotal + shipping + tax;

  const totalItems = cartItems.reduce((sum: number, item: any) => sum + item.qty, 0)

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background border-b border-border">
        <div className="w-full mx-auto px-4 sm:px-8 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.push('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Shopping Cart</h1>
                <p className="text-sm text-muted-foreground">
                  {cartItems.length} items in your cart
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full mx-auto px-4 sm:px-8 py-8">
        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">Loading your cart...</p>
          </div>
        ) : cartItems.length === 0 ? (
          // Empty Cart State
          <div className="text-center py-16">
            <ShoppingCart className="w-24 h-24 text-muted-foreground/40 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-foreground mb-4">Your cart is empty</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Looks like you haven't added any items to your cart yet. Start shopping to discover amazing products!
            </p>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8" onClick={() => router.push('/')}>
              Start Shopping
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {/* Cart Items */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">
                    Cart Items ({cartItems.length})
                  </h2>
                  <Badge variant="secondary" className="text-green-600">
                    All items available
                  </Badge>
                </div>

                {cartItems.map((item: any) => (
                  <Card key={item._id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="flex-shrink-0">
                          <img
                            src={item.productId.images[0]}
                            alt={item.productId.name}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-foreground line-clamp-2 mb-1">
                                {item.productId.name}
                              </h3>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm text-muted-foreground">Brand: {item.productId.brand}</span>
                                <Badge variant="outline" className="text-green-600 border-green-200">
                                  In Stock
                                </Badge>
                              </div>
                            </div>

                            {/* Remove Button */}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(item.productId._id)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          {/* Price and Quantity */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              {/* Quantity Controls */}
                              <div className="flex items-center border border-input rounded-lg">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => updateQuantity(item.productId._id, -1)}
                                  className="h-8 w-8"
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="w-8 text-center text-sm font-medium text-foreground">
                                  {item.qty}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => updateQuantity(item.productId._id, 1)}
                                  className="h-8 w-8"
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              {item.productId.salePrice ? (
                                <>
                                  <div className="text-lg font-bold text-foreground">
                                    Rs {(item.productId.salePrice * item.qty).toLocaleString()}
                                  </div>
                                  <div className="flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground line-through">
                                      Rs {(item.productId.price * item.qty).toLocaleString()}
                                    </span>
                                    <Badge variant="secondary" className="text-destructive text-xs">
                                      Save Rs {((item.productId.price - item.productId.salePrice) * item.qty).toLocaleString()}
                                    </Badge>
                                  </div>
                                </>
                              ) : (
                                <div className="text-lg font-bold text-foreground">
                                  Rs {(item.productId.price * item.qty).toLocaleString()}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Features */}
              <Card>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <Truck className="w-8 h-8 text-primary mx-auto mb-2" />
                      <h4 className="font-semibold text-foreground mb-1">Free Shipping</h4>
                      <p className="text-sm text-muted-foreground">On orders over Rs 999</p>
                    </div>
                    <div className="text-center">
                      <RotateCcw className="w-8 h-8 text-primary mx-auto mb-2" />
                      <h4 className="font-semibold text-foreground mb-1">Easy Returns</h4>
                      <p className="text-sm text-muted-foreground">30-day return policy</p>
                    </div>
                    <div className="text-center">
                      <Shield className="w-8 h-8 text-primary mx-auto mb-2" />
                      <h4 className="font-semibold text-foreground mb-1">Secure Payment</h4>
                      <p className="text-sm text-muted-foreground">100% safe & secure</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Order Summary */}
            <div className="space-y-6">
              <Card className="sticky top-8">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Order Summary</h3>

                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal ({totalItems} items)</span>
                      <span className="text-foreground">Rs {subtotal.toLocaleString()}</span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Discount</span>
                        <span className="text-green-600">-Rs {discount.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className={shipping === 0 ? "text-green-600" : "text-foreground"}>
                        {shipping === 0 ? "FREE" : `Rs ${shipping}`}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax (18%)</span>
                      <span className="text-foreground">Rs {tax.toFixed(0)}</span>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="flex justify-between text-lg font-bold mb-6">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground">Rs {total.toLocaleString()}</span>
                  </div>

                  <Button onClick={() => router.push('/checkout')} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-base">
                    Proceed to Checkout
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>

                  <div className="text-center mt-4">
                    <Button variant="link" className="text-muted-foreground" onClick={() => router.push('/')}>
                      Continue Shopping
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Security Badge */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Secure Checkout</p>
                      <p className="text-xs text-muted-foreground">SSL encrypted payment</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}