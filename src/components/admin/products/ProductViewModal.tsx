"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Product } from "./ProductsTable";

type ProductViewModalProps = {
    isOpen: boolean;
    onClose: () => void;
    product: Product | null;
};

export default function ProductViewModal({
    isOpen,
    onClose,
    product,
}: ProductViewModalProps) {
    if (!product) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" style={{ maxWidth: "800px" }}>
                <DialogHeader>
                    <DialogTitle>Product Details</DialogTitle>
                    <DialogDescription>
                        Complete information about this product
                    </DialogDescription>
                </DialogHeader >

                <div className="space-y-6">
                    {/* Images */}
                    {product.images.length > 0 && (
                        <div className="space-y-3">
                            <Label className="text-gray-900 font-semibold">Product Images</Label>
                            <div className="grid grid-cols-4 gap-3">
                                {product.images.map((img, index) => (
                                    <div
                                        key={index}
                                        className="aspect-square rounded-lg border-2 border-gray-200 overflow-hidden"
                                    >
                                        <img
                                            src={img}
                                            alt={`${product.name} ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <Separator />

                    {/* Basic Information */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Basic Information
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-gray-600">Product Name</Label>
                                <p className="font-semibold mt-1">{product.name}</p>
                            </div>
                            <div>
                                <Label className="text-gray-600">Category</Label>
                                <p className="font-semibold mt-1">{product.category}</p>
                            </div>
                            <div>
                                <Label className="text-gray-600">Brand</Label>
                                <p className="font-semibold mt-1">
                                    {product.brand || "N/A"}
                                </p>
                            </div>
                        </div>
                        <div>
                            <Label className="text-gray-600">Description</Label>
                            <p className="mt-1 text-gray-700">
                                {product.description || "No description available"}
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Pricing & Inventory */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">
                            Pricing & Inventory
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-gray-600">Price</Label>
                                <p className="font-semibold mt-1 text-primary text-lg">
                                    Rs. {product.price.toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <Label className="text-gray-600">Stock Quantity</Label>
                                <p
                                    className={`font-semibold mt-1 text-lg ${product.stock === 0
                                        ? "text-red-600"
                                        : product.stock < 20
                                            ? "text-orange-600"
                                            : "text-green-600"
                                        }`}
                                >
                                    {product.stock} units
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent >
        </Dialog >
    );
}
