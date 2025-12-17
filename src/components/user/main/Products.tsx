import { ChevronsRight, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/api";

export default function Products({ title, products }: { title: string; products: Product[] }) {
    const router = useRouter();

    // Generate placeholder image if image URL is invalid
    const getProductImage = (product: Product) => {
        const image = product.images[0];
        // Check if it's a full URL
        if (image && (image.startsWith('http://') || image.startsWith('https://'))) {
            return image;
        }
        // Otherwise use a placeholder
        const hash = product.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return `https://picsum.photos/300/300?random=${hash}`;
    };

    const handleProductClick = (product: Product) => {
        router.push(`/products/${product.name}`);
        if (localStorage.getItem("product_id")) {
            localStorage.removeItem("product_id");
        }
        localStorage.setItem("product_id", product._id);
    };

    return (
        <section className="py-12 w-full">
            <div className="w-full mx-auto px-4 sm:px-8">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <div className="flex items-center justify-center mb-6">
                        <div className="flex-1 h-px bg-primary w-full"></div>
                        <h2 className="text-2xl md:text-3xl font-semibold mx-6">
                            {title}
                        </h2>
                        <div className="flex-1 h-px bg-primary"></div>
                        <Link href="#" className="ml-6 text-sm text-gray-400 font-normal flex items-center gap-1 transition-colors hover:text-black">
                            <span className="">View All</span>
                            <ChevronsRight strokeWidth={1.2} />
                        </Link>
                    </div>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {products?.map((product) => (
                        <div
                            key={product._id}
                            className="group bg-white rounded-lg border border-gray-200 hover:border-primary/50 hover:shadow-lg transition-all duration-200 overflow-hidden cursor-pointer"
                            onClick={() => handleProductClick(product)}
                        >
                            {/* Product Image */}
                            <div className="relative overflow-hidden bg-gray-100">
                                <img
                                    src={getProductImage(product)}
                                    alt={product.name}
                                    className="w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                {product.salePrice && (
                                    <div className="absolute top-2 left-2">
                                        <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                                            SALE
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Product Info */}
                            <div className="p-3">
                                <h3 className="font-medium text-gray-800 line-clamp-2 text-sm mb-2">
                                    {product.name}
                                </h3>

                                {/* Rating */}
                                <div className="flex items-center gap-1 mb-2">
                                    <div className="flex">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`w-3 h-3 ${star <= Math.floor(product.ratings) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs text-gray-500">({product.ratings})</span>
                                </div>

                                {/* Price */}
                                <div className="flex items-center gap-2">
                                    {product.salePrice ? (
                                        <>
                                            <span className="text-base font-bold text-primary">
                                                Rs {product.salePrice.toLocaleString()}
                                            </span>
                                            <span className="text-sm text-gray-500 line-through">
                                                Rs {product.price.toLocaleString()}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-base font-bold text-primary">
                                            Rs {product.price.toLocaleString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}