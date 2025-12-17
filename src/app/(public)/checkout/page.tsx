"use client"

import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, Truck, Shield, CheckCircle2, MapPin, Calendar, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cartApi, orderApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSocket } from "@/contexts/socket-context";

export default function CheckoutPage() {
  const { socket } = useSocket()
  const [activeStep, setActiveStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("CARD");
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null)
  const [guestId, setGuestId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    fullName: "",
    address: "",
    phone: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  })
  useEffect(() => {
    setUserId(localStorage.getItem("user_id"))
    setGuestId(localStorage.getItem("guest_id"))
  }, [])

  const { data, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: () => cartApi.getCart({ id: userId || guestId || "" }),
    enabled: !!(userId || guestId)
  })
  const queryClient = useQueryClient()

  const cartItems = data?.data?.products || []

  const subtotal = cartItems.reduce((sum: number, item: any) => {
    const price = item.productId.salePrice || item.productId.price
    return sum + (price * item.qty)
  }, 0)
  const shipping = subtotal > 999 ? 0 : 99;
  const tax = subtotal * 0.18;
  const total = subtotal + shipping + tax;

  const steps = [
    { id: 1, name: "Shipping", description: "Address details" },
    { id: 2, name: "Payment", description: "Payment method" },
    { id: 3, name: "Review", description: "Order summary" }
  ];

  const { mutateAsync: createOrder } = orderApi.createOrder()

  useEffect(() => {
    if (userId && socket) {
      socket.emit("joinUser", userId)
    }
  }, [socket])

  const handlePlaceOrder = () => {

    const payload = {
      id: userId || guestId || "",
      orderItems: cartItems.map((item: any) => ({
        productId: item.productId._id,
        qty: item.qty,
        price: item.productId.salePrice || item.productId.price
      })),
      shippingAddress: {
        fullName: formData.fullName,
        address: formData.address,
        phone: formData.phone,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
        country: formData.country
      },
      paymentMethod,
    }

    createOrder(payload, {
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: ["cart"] })
        toast.success("Order placed successfully")
        console.log(res)
        router.push(res.data.sessionUrl)
      },
      onError: (err) => {
        toast.error("Failed to place order")
        console.log(err)
      }
    })

  }

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background border-b border-border">
        <div className="w-full mx-auto px-4 sm:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Logo" className="h-8 w-auto" />
                <span className="text-xl font-bold text-foreground">ShopHub</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="w-4 h-4" />
              <span>Secure Checkout</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column - Checkout Steps */}
          <div className="lg:col-span-2 space-y-8">
            {/* Progress Steps */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  {steps.map((step, index) => (
                    <div key={step.id} className="flex items-center">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${activeStep >= step.id
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-muted-foreground/30 text-muted-foreground"
                        }`}>
                        {activeStep > step.id ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <span className="font-semibold">{step.id}</span>
                        )}
                      </div>
                      <div className="ml-3">
                        <div className={`text-sm font-medium ${activeStep >= step.id ? "text-foreground" : "text-muted-foreground"
                          }`}>
                          {step.name}
                        </div>
                        <div className="text-xs text-muted-foreground">{step.description}</div>
                      </div>
                      {index < steps.length - 1 && (
                        <div className={`w-12 h-0.5 mx-4 ${activeStep > step.id ? "bg-primary" : "bg-muted-foreground/30"
                          }`} />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            {activeStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Shipping Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input id="fullName" onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder="John Doe" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="123 Main Street" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input id="city" onChange={(e) => setFormData({ ...formData, city: e.target.value })} placeholder="Mumbai" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input id="state" onChange={(e) => setFormData({ ...formData, state: e.target.value })} placeholder="Maharashtra" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="postalCode">Postal Code</Label>
                      <Input id="postalCode" onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })} placeholder="400001" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input id="phone" onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+91 98765 43210" />
                    </div>
                  </div>

                  <div className="">
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input id="country" onChange={(e) => setFormData({ ...formData, country: e.target.value })} placeholder="Pakistan" />
                    </div>
                  </div>

                  <Button
                    className="w-full bg-primary hover:bg-primary/90"
                    onClick={() => setActiveStep(2)}
                  >
                    Continue to Payment
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Payment Method */}
            {activeStep === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value)} className="space-y-4">
                    <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:border-primary/50 transition-colors">
                      <RadioGroupItem value="CARD" id="CARD" />
                      <Label htmlFor="CARD" className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between">
                          <span>Credit/Debit Card</span>
                          <div className="flex gap-2">
                            <span className="text-xs bg-muted px-2 py-1 rounded">Visa</span>
                            <span className="text-xs bg-muted px-2 py-1 rounded">MasterCard</span>
                          </div>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:border-primary/50 transition-colors">
                      <RadioGroupItem value="COD" id="COD" />
                      <Label htmlFor="COD" className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between">
                          <span>Cash on Delivery</span>
                          <Badge variant="secondary">+Rs 30 fee</Badge>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>

                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setActiveStep(1)}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1 bg-primary hover:bg-primary/90"
                      onClick={() => setActiveStep(3)}
                    >
                      Continue to Review
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Order Review */}
            {activeStep === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Order Review
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Shipping Address Review */}
                  <div className="p-4 border border-border rounded-lg">
                    <h4 className="font-semibold text-foreground mb-2">Shipping Address</h4>
                    <p className="text-sm text-muted-foreground">
                      John Doe<br />
                      123 Main Street<br />
                      Mumbai, Maharashtra 400001<br />
                      +91 98765 43210
                    </p>
                    <Button variant="link" className="p-0 h-auto text-primary mt-2">
                      Change address
                    </Button>
                  </div>

                  {/* Payment Method Review */}
                  <div className="p-4 border border-border rounded-lg">
                    <h4 className="font-semibold text-foreground mb-2">Payment Method</h4>
                    <p className="text-sm text-muted-foreground capitalize">
                      {paymentMethod.replace('-', ' ')}
                    </p>
                    <Button variant="link" className="p-0 h-auto text-primary mt-2">
                      Change payment method
                    </Button>
                  </div>

                  {/* Delivery Estimate */}
                  <div className="p-4 border border-primary/20 rounded-lg bg-primary/5">
                    <div className="flex items-center gap-3">
                      <Truck className="w-5 h-5 text-primary" />
                      <div>
                        <h4 className="font-semibold text-foreground">Estimated Delivery</h4>
                        <p className="text-sm text-muted-foreground">2-3 business days</p>
                      </div>
                      <Calendar className="w-5 h-5 text-primary ml-auto" />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setActiveStep(2)}
                    >
                      Back
                    </Button>
                    <Button className="flex-1 bg-primary hover:bg-primary/90" onClick={handlePlaceOrder}>
                      <Lock className="w-4 h-4 mr-2" />
                      Place Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="space-y-6">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Cart Items */}
                <div className="space-y-4">
                  {cartItems.map((item: any) => (
                    <div key={item._id} className="flex items-center gap-3">
                      <img
                        src={item.productId.images[0]}
                        alt={item.productId.name}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-foreground line-clamp-1">
                          {item.productId.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Qty: {item.qty}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-foreground">
                          Rs {(item.productId.salePrice || item.productId.price) * item.qty}
                        </div>
                        {item.productId.salePrice && (
                          <div className="text-xs text-muted-foreground line-through">
                            Rs {item.productId.price * item.qty}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">Rs {subtotal.toLocaleString()}</span>
                  </div>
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
                  {paymentMethod === "cod" && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">COD Fee</span>
                      <span className="text-foreground">Rs 30</span>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Total */}
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-foreground">Total</span>
                  <span className="text-foreground">
                    Rs {(total + (paymentMethod === "cod" ? 30 : 0)).toLocaleString()}
                  </span>
                </div>

                {/* Security Badge */}
                <div className="flex items-center justify-center gap-2 p-3 bg-muted/30 rounded-lg">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground">
                    Secure SSL Encryption • 100% Safe & Secure
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Support Card */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold text-foreground mb-2">Need Help?</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Our support team is here to help you with your order.
                </p>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="text-foreground">support@shophub.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone:</span>
                    <span className="text-foreground">+91 1800-123-456</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}