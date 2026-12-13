
import { Link } from "react-router"

import { Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import {
    formatCurrency,
    formatQuantity,
} from "@/lib/formatters"

import type { Inventory } from "@/features/inventory/types/inventory.types"
import type { Product } from "@/features/products/types/product.types"

import {
    WASTE_REASON_LABELS,
} from "../types/waste.types"

import type {
    Waste,
    WasteReason,
} from "../types/waste.types"

interface WasteTableProps {
    records: Waste[]
    inventory: Inventory[]
    products: Product[]
}

const reasonColors: Record<WasteReason, string> = {
    EXPIRED: "bg-red-100 text-red-800",
    DAMAGED: "bg-orange-100 text-orange-800",
    SPOILAGE: "bg-amber-100 text-amber-800",
    QUALITY_ISSUE: "bg-yellow-100 text-yellow-800",
    TEMPERATURE_ABUSE: "bg-blue-100 text-blue-800",
    CONTAMINATION: "bg-purple-100 text-purple-800",
    OTHER: "bg-slate-100 text-slate-800",
}

function formatTimestamp(value: string): string {
    return new Intl.DateTimeFormat("en-CA", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Vancouver",
    }).format(new Date(value))
}

export default function WasteTable({
    records,
    inventory,
    products,
}: WasteTableProps) {
    const inventoryMap = new Map(
        inventory.map((item) => [item.id, item])
    )

    const productMap = new Map(
        products.map((product) => [
            product.id,
            product,
        ])
    )

    if (records.length === 0) {
        return (
            <div className="py-12 text-center">
                <Trash2 className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                <p className="font-medium">
                    No waste records found
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                    Record waste or adjust your filters.
                </p>
            </div>
        )
    }

    return (
        <div className="w-full overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Record ID</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead>Reason</TableHead>

                        <TableHead className="text-right">
                            Quantity
                        </TableHead>

                        <TableHead className="text-right">
                            Unit Cost
                        </TableHead>

                        <TableHead className="text-right">
                            Total Loss
                        </TableHead>

                        <TableHead>Notes</TableHead>
                        <TableHead>Recorded At</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {records.map((record) => {
                        const item = inventoryMap.get(
                            record.inventoryId
                        )

                        const product = item
                            ? productMap.get(item.productId)
                            : undefined

                        return (
                            <TableRow key={record.id}>
                                <TableCell>
                                    #{record.id}
                                </TableCell>

                                <TableCell>
                                    <p className="font-medium">
                                        {product?.name ??
                                            "Unknown product"}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                        {product?.sku}
                                    </p>
                                </TableCell>

                                <TableCell>
                                    <Link
                                        to={`/batches?inventoryId=${record.inventoryId}`}
                                        className="text-sm font-medium text-primary hover:underline"
                                    >
                                        Batch #{record.batchId}
                                    </Link>
                                </TableCell>

                                <TableCell>
                                    <Badge
                                        className={
                                            reasonColors[
                                            record.wasteReason
                                            ]
                                        }
                                    >
                                        {
                                            WASTE_REASON_LABELS[
                                            record.wasteReason
                                            ]
                                        }
                                    </Badge>
                                </TableCell>

                                <TableCell className="whitespace-nowrap text-right">
                                    {formatQuantity(
                                        record.quantity
                                    )}{" "}
                                    {product?.unitOfMeasure}
                                </TableCell>

                                <TableCell className="whitespace-nowrap text-right">
                                    {new Intl.NumberFormat(
                                        "en-CA",
                                        {
                                            style: "currency",
                                            currency: "CAD",
                                            maximumFractionDigits: 4,
                                        }
                                    ).format(record.unitCost)}
                                </TableCell>

                                <TableCell className="whitespace-nowrap text-right font-semibold text-red-600">
                                    {formatCurrency(
                                        record.totalLoss
                                    )}
                                </TableCell>

                                <TableCell
                                    className="max-w-[200px] truncate text-sm text-muted-foreground"
                                    title={
                                        record.notes ?? undefined
                                    }
                                >
                                    {record.notes || "—"}
                                </TableCell>

                                <TableCell className="whitespace-nowrap text-sm">
                                    {formatTimestamp(
                                        record.createdAt
                                    )}
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
