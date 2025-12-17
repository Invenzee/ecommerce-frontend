"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Customer } from "./CustomersTable";

type CustomerViewModalProps = {
    isOpen: boolean;
    onClose: () => void;
    customer: Customer | null;
};

export default function CustomerViewModal({ isOpen, onClose, customer }: CustomerViewModalProps) {
    if (!customer) return null;
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Customer Details</DialogTitle>
                    <DialogDescription>Read‑only view of the selected customer</DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-gray-900">Basic Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-gray-600">Name</Label>
                                <p className="mt-1 font-medium">{customer.name}</p>
                            </div>
                            <div>
                                <Label className="text-gray-600">Email</Label>
                                <p className="mt-1 font-medium">{customer.email}</p>
                            </div>
                            <div>
                                <Label className="text-gray-600">Phone</Label>
                                <p className="mt-1 font-medium">{customer.phone}</p>
                            </div>
                            <div>
                                <Label className="text-gray-600">Status</Label>
                                <Badge variant={customer.status === "active" ? "default" : "secondary"}>
                                    {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
                                </Badge>
                            </div>
                            <div>
                                <Label className="text-gray-600">Created At</Label>
                                <p className="mt-1 font-medium">{new Date(customer.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>
                    <Separator />
                    {/* Notes */}
                    {/* Placeholder for future extensions */}
                </div>
            </DialogContent>
        </Dialog>
    );
}
