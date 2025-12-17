"use client"

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Star, Heart, Share2, Truck, Shield, RotateCcw, ChevronLeft, ChevronRight, ShoppingCart, Plus, Minus, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { products } from "@/dummy/product";
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cartApi, productApi } from "@/lib/api";
import { toast } from "sonner";

export default function ProductPage() {

  const [productId, setProductId] = useState<string | null>(null);
  const { mutate: addToCart, isPending: isAddingToCart } = cartApi.addToCart()
  const queryClient = useQueryClient()

  useEffect(() => {
    setProductId(localStorage.getItem("product_id"));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => productId ? productApi.getProductById(productId) : Promise.resolve(null),
    enabled: !!productId,
  });
  const product = res?.data

  const frequentlyBought = products.slice(4, 7);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [userId, setUserId] = useState<string | null>(null);
  const [guestId, setGuestId] = useState<string | null>(null);

  useEffect(() => {
    setUserId(localStorage.getItem("user_id"));
    setGuestId(localStorage.getItem("guest_id"));
  }, [])

  const handleAddToCart = () => {

    const payload = {
      productId: product._id as string,
      quantity: quantity as number,
      userId: userId as string,
      guestId: guestId as string,
    }

    addToCart(payload, {
      onSuccess: () => {
        toast.success("Product added to cart");
        queryClient.invalidateQueries({ queryKey: ['cart'] })
      },
      onError: (error) => {
        toast.error("Failed to add product to cart");
      }
    })
  };

  if (!product || isLoading) {
    return (
      <main className="p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </main>
    )
  }

  const nextImage = () => {
    setSelectedImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = () => {
    setSelectedImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1));
  };

  const increaseQuantity = () => setQuantity(prev => prev + 1);
  const decreaseQuantity = () => setQuantity(prev => prev > 1 ? prev - 1 : 1);

  return (
    <div className="min-h-screen bg-background">
      {/* Main Product Section */}
      <div className="w-full mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">

          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image with Zoom */}
            <div className="relative aspect-square overflow-hidden rounded-xl bg-muted group">
              <Zoom>
                <img
                  src={product.images?.[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover cursor-zoom-in"
                />
              </Zoom>

              {/* Zoom Icon */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="bg-background/80 text-foreground p-2 rounded-full shadow-lg">
                  <ZoomIn className="w-5 h-5" />
                </div>
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-background/80 hover:bg-background text-foreground p-2 rounded-full shadow-lg transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-background/80 hover:bg-background text-foreground p-2 rounded-full shadow-lg transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Sale Badge */}
              {product.salePrice && (
                <Badge className="absolute top-4 left-4 bg-destructive text-destructive-foreground px-3 py-1 text-sm">
                  SALE
                </Badge>
              )}
            </div>

            {/* Thumbnail Gallery */}
            <div className="grid grid-cols-4 gap-3">
              {product.images?.map((image: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 transition-all relative group ${selectedImage === index
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/50"
                    }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {/* Zoom overlay on thumbnails */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200 flex items-center justify-center">
                    <ZoomIn className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-3">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${star <= Math.floor(product.ratings)
                        ? "fill-yellow-400 text-yellow-400"
                        : star === Math.ceil(product.ratings) && !Number.isInteger(product.ratings)
                          ? "fill-yellow-400 text-yellow-400 opacity-50"
                          : "text-muted-foreground"
                        }`}
                    />
                  ))}
                </div>
                <span className="text-muted-foreground">
                  {product.ratings} ({product.ratings} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                {product.salePrice ? (
                  <>
                    <span className="text-3xl font-bold text-foreground">
                      Rs {product.salePrice}
                    </span>
                    <span className="text-xl text-muted-foreground line-through">
                      Rs {product.price}
                    </span>
                    <Badge variant="secondary" className="text-destructive">
                      Save Rs {product.price - product.salePrice}
                    </Badge>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-foreground">
                    Rs {product.price}
                  </span>
                )}
              </div>
            </div>

            {/* Color Selection */}
            {/* <div>
              <h3 className="font-semibold text-foreground mb-3">Color</h3>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${selectedColor === color
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:border-primary/50"
                      }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div> */}

            {/* Size Selection */}
            {/* <div>
              <h3 className="font-semibold text-foreground mb-3">Size</h3>
              <div className="flex gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border transition-all ${selectedSize === size
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:border-primary/50 text-foreground"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div> */}

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-input rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={decreaseQuantity}
                  className="h-12 w-12"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-12 text-center font-semibold text-foreground">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={increaseQuantity}
                  className="h-12 w-12"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <Button className="flex-1 h-12 bg-primary hover:bg-primary/90 text-primary-foreground" onClick={handleAddToCart}>
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>

              <Button variant="outline" size="icon" className="h-12 w-12">
                <Heart className="w-5 h-5" />
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 py-6 border-y border-border">
              <div className="text-center">
                <Truck className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-sm text-foreground font-medium">Free Shipping</p>
                <p className="text-xs text-muted-foreground">Over Rs 999</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-sm text-foreground font-medium">30-Day Return</p>
                <p className="text-xs text-muted-foreground">Easy returns</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-sm text-foreground font-medium">2-Year Warranty</p>
                <p className="text-xs text-muted-foreground">Full coverage</p>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-16">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specifications">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="space-y-4 pt-6">
            <p className="text-foreground leading-relaxed">{product.description}</p>
            {/* <ul className="space-y-2">
              {product.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-3 text-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  {feature}
                </li>
              ))}
            </ul> */}
          </TabsContent>

          {/* <TabsContent value="specifications" className="pt-6">
            <div className="grid gap-4">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="flex justify-between py-3 border-b border-border last:border-b-0">
                  <span className="font-medium text-foreground">{key}</span>
                  <span className="text-muted-foreground">{value}</span>
                </div>
              ))}
            </div>
          </TabsContent> */}

          <TabsContent value="reviews" className="pt-6">
            <div className="space-y-6">
              {/* Review summary */}
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-4xl font-bold text-foreground">{product.ratings}</div>
                  <div className="flex justify-center">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground">{product.ratings} reviews</div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="shipping" className="pt-6">
            <div className="space-y-4 text-foreground">
              <p>Free standard shipping on orders over Rs 999. Delivery within 3-5 business days.</p>
              <p>Express shipping available at additional cost.</p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Frequently Bought Together */}
        <section className="">
          <h2 className="text-2xl font-bold text-foreground mb-6">Frequently Bought Together</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {frequentlyBought.map((item) => (
              <Card key={item.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground text-sm line-clamp-2">
                        {item.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {item.discoutPrice ? (
                          <>
                            <span className="text-primary font-bold">Rs {item.discoutPrice}</span>
                            <span className="text-muted-foreground text-sm line-through">Rs {item.price}</span>
                          </>
                        ) : (
                          <span className="text-primary font-bold">Rs {item.price}</span>
                        )}
                      </div>
                    </div>
                    <Button size="sm">Add</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Related Products */}
        {/* <Products title="Related Products" numberOfproducts={5} /> */}
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 bg-background border-t border-border py-4 shadow-lg">
        <div className="mx-auto px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <img
                src={product.images?.[0]}
                alt={product.name}
                className="w-12 h-12 object-cover rounded-lg"
              />
              <div>
                <h3 className="font-semibold text-foreground text-sm">{product.name}</h3>
                <div className="flex items-center gap-2">
                  {product.salePrice ? (
                    <>
                      <span className="text-primary font-bold">Rs {product.salePrice}</span>
                      <span className="text-muted-foreground text-sm line-through">Rs {product.price}</span>
                    </>
                  ) : (
                    <span className="text-primary font-bold">Rs {product.price}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center border border-input rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={decreaseQuantity}
                  className="h-10 w-10"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-10 text-center font-semibold text-foreground">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={increaseQuantity}
                  className="h-10 w-10"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8" onClick={handleAddToCart}>
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}