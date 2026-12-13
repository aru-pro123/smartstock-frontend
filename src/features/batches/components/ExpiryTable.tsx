
import { Link } from "react-router"

import { CalendarCheck } from "lucide-react"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import {
    formatDate,
    formatQuantity,
} from "@/lib/formatters"

import type { Inventory } from "@/features/inventory/types/inventory.types"
import type { Product } from "@/features/products/types/product.types"

import type { Batch } from "../types/batch.types"

import BatchStatusBadge from "./BatchStatusBadge"

interface ExpiryTableProps {
    batches: Batch[]
    inventory: Inventory[]
    products: Product[]
}

export default function ExpiryTable({
    batches,
    inventory,
    products,
}: ExpiryTableProps) {
    const inventoryMap = new Map(
        inventory.map((item) => [item.id, item])
    )

    const productMap = new Map(
        products.map((product) => [
            product.id,
            product,
        ])
    )

    const sortedBatches = [...batches].sort(
        (a, b) =>
            (a.daysUntilExpiry ?? Infinity) -
            (b.daysUntilExpiry ?? Infinity)
    )

    if (batches.length === 0) {
        return (
            <div className="py-12 text-center">
                <CalendarCheck className="mx-auto mb-3 h-10 w-10 text-emerald-600" />

                <p className="font-medium">
                    No matching batches
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                    No stock matches the selected expiry criteria.
                </p>
            </div>
        )
    }

    return (
        <div className="w-full overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Batch Number</TableHead>

                        <TableHead className="text-right">
                            Remaining Qty
                        </TableHead>

                        <TableHead>Expiry Date</TableHead>
                        <TableHead>Days to Expiry</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {sortedBatches.map((batch) => {
                        const item = inventoryMap.get(
                            batch.inventoryId
                        )

                        const product = item
                            ? productMap.get(item.productId)
                            : undefined

                        const days = batch.daysUntilExpiry

                        return (
                            <TableRow key={batch.id}>
                                <TableCell>
                                    <p className="font-medium">
                                        {product?.name ??
                                            "Unknown product"}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {product?.categoryName}
                                    </p>
                                </TableCell>

                                <TableCell>
                                    {product?.sku ?? "—"}
                                </TableCell>

                                <TableCell className="font-medium">
                                    {batch.batchNumber}
                                </TableCell>

                                <TableCell className="whitespace-nowrap text-right">
                                    {formatQuantity(
                                        batch.quantityRemaining
                                    )}{" "}

                                    <span className="text-xs text-muted-foreground">
                                        {product?.unitOfMeasure}
                                    </span>
                                </TableCell>

                                <TableCell className="whitespace-nowrap">
                                    {batch.expiryDate
                                        ? formatDate(
                                            batch.expiryDate
                                        )
                                        : "—"}
                                </TableCell>

                                <TableCell>
                                    {days === null ? (
                                        "—"
                                    ) : days < 0 ? (
                                        <span className="font-medium text-red-600">
                                            {Math.abs(days)} days overdue
                                        </span>
                                    ) : days === 0 ? (
                                        <span className="font-medium text-amber-600">
                                            Today
                                        </span>
                                    ) : (
                                        <span
                                            className={
                                                days <= 7
                                                    ? "font-medium text-amber-600"
                                                    : ""
                                            }
                                        >
                                            {days} days
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell>
                                    <BatchStatusBadge
                                        status={batch.status}
                                    />
                                </TableCell>


                                <TableCell>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            to={`/batches?inventoryId=${batch.inventoryId}`}
                                            className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md border border-input px-3 text-xs font-medium hover:bg-accent"
                                        >
                                            View Batches
                                        </Link>

                                        {batch.status === "EXPIRED" &&
                                            batch.quantityRemaining > 0 &&
                                            item?.active &&
                                            product?.active && (
                                                <Link
                                                    to={`/waste/new?inventoryId=${batch.inventoryId}&batchId=${batch.id}`}
                                                    className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md border border-red-200 px-3 text-xs font-medium text-red-600 hover:bg-red-50"
                                                >
                                                    Record Waste
                                                </Link>
                                            )}
                                    </div>
                                </TableCell>

                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
