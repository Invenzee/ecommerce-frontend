"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Search, Filter, Download, Trash2 } from "lucide-react";
import CustomersTable, { Customer } from "@/components/admin/customers/CustomersTable";
import CustomerFormModal, { CustomerFormData } from "@/components/admin/customers/CustomerFormModal";
import CustomerViewModal from "@/components/admin/customers/CustomerViewModal";

// Sample customer data
const initialCustomers: Customer[] = [
    {
        id: 1,
        name: "John Doe",
        email: "john@example.com",
        phone: "+1 555 1234",
        status: "active",
        createdAt: "2025-11-10",
    },
    {
        id: 2,
        name: "Jane Smith",
        email: "jane@example.com",
        phone: "+1 555 5678",
        status: "inactive",
        createdAt: "2025-11-12",
    },
    {
        id: 3,
        name: "Alice Johnson",
        email: "alice@example.com",
        phone: "+1 555 9012",
        status: "active",
        createdAt: "2025-11-15",
    },
    {
        id: 4,
        name: "Bob Brown",
        email: "bob@example.com",
        phone: "+1 555 3456",
        status: "active",
        createdAt: "2025-11-18",
    },
    {
        id: 5,
        name: "Charlie Davis",
        email: "charlie@example.com",
        phone: "+1 555 7890",
        status: "inactive",
        createdAt: "2025-11-20",
    },
];

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [formMode, setFormMode] = useState<"create" | "edit">("create");

    const filteredCustomers = customers.filter(
        (c) =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.phone.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleView = (c: Customer) => {
        setSelectedCustomer(c);
        setIsViewOpen(true);
    };

    const handleEdit = (c: Customer) => {
        setSelectedCustomer(c);
        setFormMode("edit");
        setIsFormOpen(true);
    };

    const handleDelete = (c: Customer) => {
        setSelectedCustomer(c);
        setIsDeleteOpen(true);
    };

    const confirmDelete = () => {
        if (selectedCustomer) {
            setCustomers(customers.filter((c) => c.id !== selectedCustomer.id));
            setSelectedIds(selectedIds.filter((id) => id !== selectedCustomer.id));
            setIsDeleteOpen(false);
            setSelectedCustomer(null);
        }
    };

    const handleCreate = () => {
        setSelectedCustomer(null);
        setFormMode("create");
        setIsFormOpen(true);
    };

    const handleSaveCustomer = (data: CustomerFormData) => {
        if (formMode === "create") {
            const newCustomer: Customer = {
                ...data,
                id: Math.max(...customers.map((c) => c.id), 0) + 1,
                createdAt: new Date().toISOString().split("T")[0],
            } as Customer;
            setCustomers([...customers, newCustomer]);
        } else if (selectedCustomer) {
            setCustomers(
                customers.map((c) => (c.id === selectedCustomer.id ? { ...c, ...data } : c))
            );
        }
    };

    const handleBulkDelete = () => {
        if (selectedIds.length > 0) {
            setCustomers(customers.filter((c) => !selectedIds.includes(c.id)));
            setSelectedIds([]);
        }
    };

    // Stats
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter((c) => c.status === "active").length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
                    <p className="text-gray-600 mt-1">Manage your customer base</p>
                </div>
                <Button onClick={handleCreate} className="bg-primary hover:bg-primary/90 gap-2">
                    <Plus className="w-4 h-4" />
                    Add Customer
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Customers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalCustomers}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600">Active Customers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{activeCustomers}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Table Card */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Customer List</CardTitle>
                        <div className="flex items-center gap-3">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search customers..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 w-64"
                                />
                            </div>
                            {selectedIds.length > 0 && (
                                <Button variant="destructive" size="sm" className="gap-2" onClick={handleBulkDelete}>
                                    <Trash2 className="w-4 h-4" />
                                    Delete ({selectedIds.length})
                                </Button>
                            )}
                            <Button variant="outline" size="sm" className="gap-2">
                                <Filter className="w-4 h-4" />
                                Filter
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2">
                                <Download className="w-4 h-4" />
                                Export
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <CustomersTable
                        customers={filteredCustomers}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        selectedIds={selectedIds}
                        onSelectionChange={setSelectedIds}
                    />
                </CardContent>
            </Card>

            {/* View Modal */}
            <CustomerViewModal isOpen={isViewOpen} onClose={() => setIsViewOpen(false)} customer={selectedCustomer} />

            {/* Form Modal */}
            <CustomerFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveCustomer}
                initialData={selectedCustomer || undefined}
                mode={formMode}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. It will permanently delete customer{' '}
                            <span className="font-semibold">{selectedCustomer?.name}</span>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete Customer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
