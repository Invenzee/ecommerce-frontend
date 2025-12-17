import { useEffect, useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { ShoppingBasket, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "@/lib/api";
import { toast } from "sonner";

export default function CartIcon() {

    const [userId, setUserId] = useState<string | null>(null)
    const [guestId, setGuestId] = useState<string | null>(null)

    useEffect(() => {
        setUserId(localStorage.getItem("user_id"))
        setGuestId(localStorage.getItem("guest_id"))
    }, [])

    const { data } = useQuery({
        queryKey: ["cart"],
        queryFn: () => cartApi.getCart({ id: userId || guestId || "" }),
    })

    console.log(data)

    const { mutate: deleteCart } = cartApi.deleteCart()
    const { mutate: updateCart } = cartApi.updateCart()
    const queryClient = useQueryClient()

    const [hasItemsInCart, setHasItemsInCart] = useState(true);
    const [itemCount, setItemCount] = useState(0);
    const [totalPrice, setTotalPrice] = useState(0);
    const [discount, setDiscount] = useState(0);
    const [finalPrice, setFinalPrice] = useState(0);
    const [openCart, setOpenCart] = useState(false);
    const router = useRouter()

    useEffect(() => {
        if (data?.data?.products) {
            setHasItemsInCart(data.data.products.length > 0)
            setItemCount(data.data.products.length)
            const total = data.data.products.reduce((sum: number, product: any) => {
                const price = product.productId.salePrice || product.productId.price
                return sum + (price * product.qty)
            }, 0)
            setTotalPrice(total)
            setFinalPrice(total)
        }
    }, [data])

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

    const removeItem = (id: string) => {
        const payload = {
            id: userId || guestId || "",
            productId: id,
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

    return (
        <div>
            {/* Cart Icon */}
            <div
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => setOpenCart(true)}
            >
                <div className="relative">
                    <ShoppingBasket
                        className={`transition-colors duration-200 ${hasItemsInCart ? "text-primary" : "text-gray-400"
                            } group-hover:text-primary`}
                        strokeWidth={1.5}
                        size={28}
                    />
                    {hasItemsInCart && (
                        <div className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white animate-bounce">
                            {itemCount}
                        </div>
                    )}
                </div>
                <div className="flex flex-col text-xs">
                    <span className="text-gray-500 group-hover:text-primary transition-colors">Cart</span>
                    <p className="text-primary font-bold">Rs. {finalPrice.toLocaleString()}</p>
                </div>
            </div>

            {/* Cart Sidebar */}
            <Sheet open={openCart} onOpenChange={setOpenCart}>
                <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
                    {/* Header */}
                    <SheetHeader className="border-b border-gray-200 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <ShoppingBag className="w-6 h-6 text-primary" />
                                <SheetTitle className="text-xl font-bold text-gray-800">
                                    Your Cart ({itemCount})
                                </SheetTitle>
                            </div>
                        </div>
                    </SheetHeader>

                    {/* Cart Items */}
                    <div className="flex-1 overflow-y-auto">
                        {hasItemsInCart ? (
                            <div className="p-4 space-y-4">
                                {data?.data?.products.map((item: any) => (
                                    <div
                                        key={item.productId._id}
                                        className="flex gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-all duration-200"
                                    >
                                        {/* Product Image */}
                                        <div className="w-20 h-20">
                                            <img
                                                src={item.productId.images[0]}
                                                alt={item.productId.name}
                                                className="w-20 h-20 object-cover rounded-lg bg-gray-100"
                                            />
                                        </div>

                                        {/* Product Details */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-semibold text-gray-800 text-sm line-clamp-2">
                                                    {item.productId.name}
                                                </h3>
                                                <button
                                                    onClick={() => removeItem(item.productId._id)}
                                                    className="p-1 hover:bg-red-50 rounded transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-500" />
                                                </button>
                                            </div>

                                            {/* Price and Quantity */}
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    {item.productId.salePrice ? (
                                                        <>
                                                            <span className="text-lg font-bold text-primary">
                                                                Rs {item.productId.salePrice.toLocaleString()}
                                                            </span>
                                                            <span className="text-sm text-gray-500 line-through">
                                                                Rs {item.productId.price}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="text-lg font-bold text-primary">
                                                            Rs {item.productId.price}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Quantity Controls */}
                                                <div className="flex items-center gap-2 border border-gray-300 rounded-lg">
                                                    <button
                                                        onClick={() => updateQuantity(item.productId._id, -1)}
                                                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                                                    >
                                                        <Minus className="w-4 h-4 text-gray-600" />
                                                    </button>
                                                    <span className="px-2 text-sm font-medium text-gray-800 min-w-8 text-center">
                                                        {item.qty}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.productId._id, 1)}
                                                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                                                    >
                                                        <Plus className="w-4 h-4 text-gray-600" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* Empty Cart State */
                            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                                <ShoppingBasket className="w-20 h-20 text-gray-300 mb-4" />
                                <h3 className="text-lg font-semibold text-gray-600 mb-2">Your cart is empty</h3>
                                <p className="text-gray-500 mb-6">Add some products to get started</p>
                                <button
                                    onClick={() => setOpenCart(false)}
                                    className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Footer - Order Summary */}
                    {hasItemsInCart && (
                        <div className="border-t border-gray-200 p-6 space-y-4">
                            {/* Price Breakdown */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Subtotal</span>
                                    <span className="font-medium">Rs {totalPrice.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Discount</span>
                                    <span className="font-medium text-green-600">-Rs {discount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Shipping</span>
                                    <span className="font-medium text-green-600">FREE</span>
                                </div>
                                <div className="border-t border-gray-200 pt-2">
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total</span>
                                        <span className="text-primary">Rs {finalPrice.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <button className="w-full bg-primary text-white py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 cursor-pointer" onClick={() => { router.push('/cart'); setOpenCart(false) }}>
                                Proceed to Cart
                                <ArrowRight className="w-5 h-5" />
                            </button>

                            {/* Continue Shopping */}
                            <button
                                onClick={() => { router.push('/'); setOpenCart(false) }}
                                className="w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}