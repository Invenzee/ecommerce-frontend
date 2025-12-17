"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Filter, Star, Heart, Eye, Grid3X3, List, ChevronDown, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { useQuery } from "@tanstack/react-query"
import { categoryApi, Product } from "@/lib/api"

export default function Categories() {

    const router = useRouter();
    const [categoryId, setCategoryId] = useState<string | null>(null);

    useEffect(() => {
        setCategoryId(localStorage.getItem("categoryId"));
    }, []);

    const { data: category, isLoading } = useQuery({
        queryKey: ['category', categoryId],
        queryFn: () => categoryId ? categoryApi.getCategoryById(categoryId) : Promise.resolve(null),
    });

    const products = category?.data as any || []
    const [sortBy, setSortBy] = useState("featured")
    const [viewMode, setViewMode] = useState("grid")
    const [priceRange, setPriceRange] = useState([0, 50000])
    const [selectedBrands, setSelectedBrands] = useState<string[]>([])
    const [selectedRatings, setSelectedRatings] = useState<number[]>([])
    const [isFilterOpen, setIsFilterOpen] = useState(false)

    const brands = ["Apple", "Samsung", "Sony", "Bose", "JBL", "OnePlus", "Xiaomi"]
    const categories = ["Smartphones", "Headphones", "Laptops", "Tablets", "Smartwatches", "Cameras"]

    console.log(products)

    const toggleBrand = (brand: string) => {
        setSelectedBrands(prev =>
            prev.includes(brand)
                ? prev.filter(b => b !== brand)
                : [...prev, brand]
        )
    }

    const toggleRating = (rating: number) => {
        setSelectedRatings(prev =>
            prev.includes(rating)
                ? prev.filter(r => r !== rating)
                : [...prev, rating]
        )
    }

    const clearFilters = () => {
        setPriceRange([0, 50000])
        setSelectedBrands([])
        setSelectedRatings([])
        setSortBy("featured")
    }

    const handleProductClick = (product: Product) => {
        router.push(`/products/${product.name}`);
        if (localStorage.getItem("product_id")) {
            localStorage.removeItem("product_id");
        }
        localStorage.setItem("product_id", product._id);
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="bg-muted/30 border-b border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-foreground capitalize">
                                {category?.category}
                            </h1>
                            <p className="text-muted-foreground mt-1">
                                Showing {products.length} products
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* View Toggle */}
                            <div className="flex items-center gap-1 border border-input rounded-lg p-1">
                                <Button
                                    variant={viewMode === "grid" ? "default" : "ghost"}
                                    size="icon"
                                    onClick={() => setViewMode("grid")}
                                    className="h-8 w-8"
                                >
                                    <Grid3X3 className="w-4 h-4" />
                                </Button>
                                <Button
                                    variant={viewMode === "list" ? "default" : "ghost"}
                                    size="icon"
                                    onClick={() => setViewMode("list")}
                                    className="h-8 w-8"
                                >
                                    <List className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Sort By */}
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Sort by:</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="bg-background border border-input rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                >
                                    <option value="featured">Featured</option>
                                    <option value="price-low">Price: Low to High</option>
                                    <option value="price-high">Price: High to Low</option>
                                    <option value="rating">Customer Rating</option>
                                </select>
                            </div>

                            {/* Mobile Filter Button */}
                            <Button
                                variant="outline"
                                onClick={() => setIsFilterOpen(!isFilterOpen)}
                                className="lg:hidden"
                            >
                                <Filter className="w-4 h-4 mr-2" />
                                Filters
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                <div className="flex gap-8">
                    {/* Sidebar Filters - Desktop */}
                    <div className={`hidden lg:block w-80 flex-shrink-0 ${isFilterOpen ? 'lg:block' : ''}`}>
                        <Card className="sticky top-8">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-semibold text-foreground">Filters</h3>
                                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-primary">
                                        Clear All
                                    </Button>
                                </div>

                                {/* Price Range */}
                                <div className="mb-6">
                                    <h4 className="font-medium text-foreground mb-4">Price Range</h4>
                                    <div className="space-y-4">
                                        <Slider
                                            value={priceRange}
                                            onValueChange={setPriceRange}
                                            max={50000}
                                            step={1000}
                                            className="w-full"
                                        />
                                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                                            <span>Rs {priceRange[0].toLocaleString()}</span>
                                            <span>Rs {priceRange[1].toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <Separator className="my-6" />

                                {/* Brands */}
                                <div className="mb-6">
                                    <h4 className="font-medium text-foreground mb-4">Brands</h4>
                                    <div className="space-y-2">
                                        {brands.map(brand => (
                                            <div key={brand} className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    id={`brand-${brand}`}
                                                    checked={selectedBrands.includes(brand)}
                                                    onChange={() => toggleBrand(brand)}
                                                    className="rounded border-border text-primary focus:ring-primary"
                                                />
                                                <label htmlFor={`brand-${brand}`} className="ml-2 text-sm text-foreground cursor-pointer">
                                                    {brand}
                                                </label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <Separator className="my-6" />

                                {/* Customer Ratings */}
                                <div className="mb-6">
                                    <h4 className="font-medium text-foreground mb-4">Customer Ratings</h4>
                                    <div className="space-y-2">
                                        {[4, 3, 2, 1].map(rating => (
                                            <div key={rating} className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    id={`rating-${rating}`}
                                                    checked={selectedRatings.includes(rating)}
                                                    onChange={() => toggleRating(rating)}
                                                    className="rounded border-border text-primary focus:ring-primary"
                                                />
                                                <label htmlFor={`rating-${rating}`} className="ml-2 text-sm text-foreground cursor-pointer flex items-center">
                                                    {[1, 2, 3, 4, 5].map(star => (
                                                        <Star
                                                            key={star}
                                                            className={`w-3 h-3 ${star <= rating
                                                                ? "fill-yellow-400 text-yellow-400"
                                                                : "text-gray-300"
                                                                }`}
                                                        />
                                                    ))}
                                                    <span className="ml-1">& above</span>
                                                </label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <Separator className="my-6" />

                                {/* Categories */}
                                <div>
                                    <h4 className="font-medium text-foreground mb-4">Categories</h4>
                                    <div className="space-y-2">
                                        {categories.map(category => (
                                            <div key={category} className="flex items-center justify-between group cursor-pointer">
                                                <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
                                                    {category}
                                                </span>
                                                <ChevronDown className="w-4 h-4 text-muted-foreground transform -rotate-90" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Mobile Filters Overlay */}
                    {isFilterOpen && (
                        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsFilterOpen(false)}>
                            <div className="absolute right-0 top-0 h-full w-80 bg-background overflow-y-auto" onClick={e => e.stopPropagation()}>
                                <Card className="h-full rounded-none border-r-0">
                                    <CardContent className="p-6">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-semibold text-foreground">Filters</h3>
                                            <Button variant="ghost" size="sm" onClick={() => setIsFilterOpen(false)}>
                                                Close
                                            </Button>
                                        </div>
                                        {/* Same filter content as desktop */}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}

                    {/* Products Grid */}
                    <div className="flex-1">
                        {products.length === 0 ? (
                            <div className="text-center py-16">
                                <Filter className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
                                <p className="text-muted-foreground mb-6">
                                    Try adjusting your filters or search terms
                                </p>
                                <Button onClick={clearFilters}>
                                    Clear All Filters
                                </Button>
                            </div>
                        ) : viewMode === "grid" ? (
                            // Grid View
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                                {products.map((product: any) => (
                                    <Card key={product._id} onClick={() => handleProductClick(product)} className="group hover:shadow-xl transition-all duration-300 overflow-hidden py-0! cursor-pointer">
                                        <CardContent className="p-0">
                                            {/* Product Image */}
                                            <div className="relative overflow-hidden bg-muted">
                                                <img
                                                    src={product.images[0]}
                                                    alt={product.name}
                                                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                                                />

                                                {/* Quick Actions */}
                                                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 space-y-2">
                                                    <Button variant="secondary" size="icon" className="h-8 w-8 bg-background/80 mr-2 cursor-pointer">
                                                        <Heart className="w-4 h-4" />
                                                    </Button>
                                                    <Button variant="secondary" size="icon" className="h-8 w-8 bg-background/80 cursor-pointer">
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                </div>

                                                {/* Sale Badge */}
                                                {product.salePrice !== 0 && (
                                                    <Badge className="absolute top-3 left-3 bg-destructive text-destructive-foreground">
                                                        SALE
                                                    </Badge>
                                                )}
                                            </div>

                                            {/* Product Info */}
                                            <div className="p-4">
                                                <h3 className="font-semibold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                                                    {product.name}
                                                </h3>

                                                {/* Rating */}
                                                <div className="flex items-center gap-2 mb-3">
                                                    <div className="flex">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <Star
                                                                key={star}
                                                                className={`w-3 h-3 ${star <= 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                                                    }`}
                                                            />
                                                        ))}
                                                    </div>
                                                    <span className="text-xs text-muted-foreground">(42)</span>
                                                </div>

                                                {/* Price */}
                                                <div className="flex items-center gap-2 mb-4">
                                                    {product.salePrice !== 0 ? (
                                                        <>
                                                            <span className="text-lg font-bold text-primary">
                                                                Rs {product.salePrice}
                                                            </span>
                                                            <span className="text-sm text-muted-foreground line-through">
                                                                Rs {product.price}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="text-lg font-bold text-primary">
                                                            Rs {product.price}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Add to Cart Button */}
                                                <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                                                    <ShoppingCart className="w-4 h-4 mr-2" />
                                                    Add to Cart
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            // List View
                            <div className="space-y-4">
                                {products.map((product: any) => (
                                    <Card key={product._id} onClick={() => handleProductClick(product)} className="group hover:shadow-lg transition-all duration-300 cursor-pointer py-2!">
                                        <CardContent className="px-6 py-2">
                                            <div className="flex gap-4">
                                                {/* Product Image */}
                                                <div className="flex-shrink-0">
                                                    <img
                                                        src={product.images[0]}
                                                        alt={product.name}
                                                        className="w-32 h-32 object-cover rounded-lg"
                                                    />
                                                </div>

                                                {/* Product Details */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div>
                                                            <h3 className="font-semibold text-foreground text-lg mb-2 group-hover:text-primary transition-colors">
                                                                {product.name}
                                                            </h3>
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <div className="flex">
                                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                                        <Star
                                                                            key={star}
                                                                            className={`w-4 h-4 ${star <= 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                                                                }`}
                                                                        />
                                                                    ))}
                                                                </div>
                                                                <span className="text-sm text-muted-foreground">(42 reviews)</span>
                                                            </div>
                                                            <p className="text-muted-foreground text-sm line-clamp-2">
                                                                Premium quality product with excellent features and performance.
                                                            </p>
                                                        </div>

                                                        {/* Quick Actions */}
                                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                            <Button variant="outline" size="icon">
                                                                <Heart className="w-4 h-4" />
                                                            </Button>
                                                            <Button variant="outline" size="icon">
                                                                <Eye className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        {/* Price */}
                                                        <div className="flex items-center gap-3">
                                                            {product.salePrice !== 0 ? (
                                                                <>
                                                                    <span className="text-xl font-bold text-primary">
                                                                        Rs {product.salePrice}
                                                                    </span>
                                                                    <span className="text-lg text-muted-foreground line-through">
                                                                        Rs {product.price}
                                                                    </span>
                                                                    <Badge variant="secondary" className="text-destructive">
                                                                        Save Rs {product.price - product.salePrice!}
                                                                    </Badge>
                                                                </>
                                                            ) : (
                                                                <span className="text-xl font-bold text-primary">
                                                                    Rs {product.price}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Add to Cart */}
                                                        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                                                            <ShoppingCart className="w-4 h-4 mr-2" />
                                                            Add to Cart
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}

                        {/* Load More Button */}
                        {products.length > 0 && (
                            <div className="text-center mt-12">
                                <Button variant="outline" className="px-8">
                                    Load More Products
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}