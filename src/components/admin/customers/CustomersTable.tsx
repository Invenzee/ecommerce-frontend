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

export type Customer = {
    id: number;
    name: string;
    email: string;
    phone: string;
    status: string;
    createdAt: string; // ISO date
};

type CustomersTableProps = {
    customers: Customer[];
    onView: (c: Customer) => void;
    onEdit: (c: Customer) => void;
    onDelete: (c: Customer) => void;
    selectedIds: number[];
    onSelectionChange: (ids: number[]) => void;
};

export default function CustomersTable({
    customers,
    onView,
    onEdit,
    onDelete,
    selectedIds,
    onSelectionChange,
}: CustomersTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const totalPages = Math.ceil(customers.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const currentCustomers = customers.slice(startIdx, endIdx);

    const isAllSelected =
        currentCustomers.length > 0 && currentCustomers.every((c) => selectedIds.includes(c.id));

    const toggleAll = () => {
        if (isAllSelected) {
            onSelectionChange(selectedIds.filter((id) => !currentCustomers.find((c) => c.id === id)));
        } else {
            const newIds = currentCustomers.map((c) => c.id);
            onSelectionChange([...new Set([...selectedIds, ...newIds])]);
        }
    };

    const toggleRow = (id: number) => {
        if (selectedIds.includes(id)) {
            onSelectionChange(selectedIds.filter((sid) => sid !== id));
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
                                <Checkbox checked={isAllSelected} onCheckedChange={toggleAll} />
                            </TableHead>
                            <TableHead>#</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Phone</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {currentCustomers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                                    No customers found
                                </TableCell>
                            </TableRow>
                        ) : (
                            currentCustomers.map((c, idx) => (
                                <TableRow key={c.id}>
                                    <TableCell>
                                        <Checkbox checked={selectedIds.includes(c.id)} onCheckedChange={() => toggleRow(c.id)} />
                                    </TableCell>
                                    <TableCell className="font-medium">{startIdx + idx + 1}</TableCell>
                                    <TableCell>{c.name}</TableCell>
                                    <TableCell className="font-mono text-sm text-gray-600">{c.email}</TableCell>
                                    <TableCell>{c.phone}</TableCell>
                                    <TableCell>
                                        <Badge variant={c.status === "active" ? "default" : "secondary"}>
                                            {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button variant="ghost" size="sm" onClick={() => onView(c)} className="h-8 w-8 p-0">
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => onEdit(c)} className="h-8 w-8 p-0">
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => onDelete(c)} className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50">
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
                        Showing {startIdx + 1} to {Math.min(endIdx, customers.length)} of {customers.length} customers
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="gap-1">
                            <ChevronLeft className="w-4 h-4" /> Previous
                        </Button>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <Button key={page} variant={currentPage === page ? "default" : "outline"} size="sm" onClick={() => setCurrentPage(page)} className="w-8 h-8 p-0">
                                    {page}
                                </Button>
                            ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="gap-1">
                            Next <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
