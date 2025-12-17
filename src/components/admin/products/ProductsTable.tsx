"use client";

import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

export type Product = {
    _id: string;
    name: string;
    description: string;
    price: number;
    salePrice: number;
    images: string[];
    category: string;
    brand: string;
    stock: number;
    ratings: number;
    newArrival: boolean;
    bestSeller: boolean;
};

type ProductsTableProps = {
    products: Product[];
    onView: (product: Product) => void;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
};

export default function ProductsTable({
    products,
    onView,
    onEdit,
    onDelete,
    selectedIds,
    onSelectionChange,
}: ProductsTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Pagination calculations
    const totalPages = Math.ceil(products.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentProducts = products.slice(startIndex, endIndex);

    // Selection handlers
    const isAllSelected =
        currentProducts.length > 0 &&
        currentProducts.every((p) => selectedIds.includes(p._id));

    const toggleAll = () => {
        if (isAllSelected) {
            onSelectionChange(
                selectedIds.filter(
                    (id) => !currentProducts.find((p) => p._id === id)
                )
            );
        } else {
            const newIds = currentProducts.map((p) => p._id);
            onSelectionChange([...new Set([...selectedIds, ...newIds])]);
        }
    };

    const toggleRow = (id: string) => {
        if (selectedIds.includes(id)) {
            onSelectionChange(selectedIds.filter((selectedId) => selectedId !== id));
        } else {
            onSelectionChange([...selectedIds, id]);
        }
    };

    return (
        <div className="space-y-4">
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-12">
                                <Checkbox
                                    checked={isAllSelected}
                                    onCheckedChange={toggleAll}
                                />
                            </TableHead>
                            <TableHead className="w-12">#</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Sale Price</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {currentProducts.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={10}
                                    className="text-center py-8 text-gray-500"
                                >
                                    No products found
                                </TableCell>
                            </TableRow>
                        ) : (
                            currentProducts.map((product, index) => (
                                <TableRow key={product._id}>
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(product._id)}
                                            onCheckedChange={() => toggleRow(product._id)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {startIndex + index + 1}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            {product.images[0] && (
                                                <img
                                                    src={product.images[0]}
                                                    alt={product.name}
                                                    className="w-10 h-10 rounded object-cover"
                                                />
                                            )}
                                            <div>
                                                <div className="font-medium">{product.name}</div>
                                                {product.brand && (
                                                    <div className="text-xs text-gray-500">
                                                        {product.brand}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {product.category}
                                    </TableCell>
                                    <TableCell className="font-semibold">
                                        <span className="line-through text-gray-400 text-sm mr-2">
                                            Rs. {product.price}
                                        </span>
                                    </TableCell>
                                    <TableCell className="font-semibold text-green-600">
                                        {
                                            !product.salePrice ? (
                                                <span>none</span>
                                            ) : (
                                                <span>Rs. {product.salePrice}</span>
                                            )
                                        }
                                    </TableCell>
                                    <TableCell>
                                        <span
                                            className={`${product.stock === 0
                                                ? "text-red-600"
                                                : product.stock < 20
                                                    ? "text-orange-600"
                                                    : "text-green-600"
                                                } font-medium`}
                                        >
                                            {product.stock}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onView(product)}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onEdit(product)}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onDelete(product)}
                                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Showing {startIndex + 1} to {Math.min(endIndex, products.length)} of{" "}
                        {products.length} products
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="gap-1"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Previous
                        </Button>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <Button
                                    key={page}
                                    variant={currentPage === page ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setCurrentPage(page)}
                                    className="w-8 h-8 p-0"
                                >
                                    {page}
                                </Button>
                            ))}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="gap-1"
                        >
                            Next
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
