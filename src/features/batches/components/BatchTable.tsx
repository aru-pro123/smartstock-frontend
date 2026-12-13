
import { Boxes, Eye } from "lucide-react"
import { Link } from "react-router"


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

import BatchStatusBadge from "./BatchStatusBadge"

import type { Batch } from "../types/batch.types"

interface BatchTableProps {
    batches: Batch[]
    unitOfMeasure?: string
}

function formatTimestamp(value: string): string {
    return new Intl.DateTimeFormat("en-CA", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Vancouver",
    }).format(new Date(value))
}

export default function BatchTable({
    batches,
    unitOfMeasure,
}: BatchTableProps) {
    if (batches.length === 0) {
        return (
            <div className="py-12 text-center">
                <Boxes className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                <p className="font-medium">
                    No batches found
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                    Receive stock or adjust your filters.
                </p>
            </div>
        )
    }

    return (
        <div className="w-full overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Batch Number</TableHead>

                        <TableHead className="text-right">
                            Received Qty
                        </TableHead>

                        <TableHead className="text-right">
                            Remaining Qty
                        </TableHead>

                        <TableHead>
                            Manufactured Date
                        </TableHead>

                        <TableHead>
                            Expiry Date
                        </TableHead>

                        <TableHead>
                            Days to Expiry
                        </TableHead>

                        <TableHead>
                            Received At
                        </TableHead>

                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {batches.map((batch) => (
                        <TableRow key={batch.id}>
                            <TableCell className="font-medium">
                                {batch.batchNumber}
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-right">
                                {formatQuantity(
                                    batch.quantityReceived
                                )}{" "}
                                <span className="text-xs text-muted-foreground">
                                    {unitOfMeasure}
                                </span>
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-right font-semibold">
                                {formatQuantity(
                                    batch.quantityRemaining
                                )}{" "}
                                <span className="text-xs font-normal text-muted-foreground">
                                    {unitOfMeasure}
                                </span>
                            </TableCell>

                            <TableCell>
                                {batch.manufacturedDate
                                    ? formatDate(
                                        batch.manufacturedDate
                                    )
                                    : "—"}
                            </TableCell>

                            <TableCell
                                className={
                                    batch.status === "EXPIRED"
                                        ? "font-medium text-red-600"
                                        : ""
                                }
                            >
                                {batch.expiryDate
                                    ? formatDate(
                                        batch.expiryDate
                                    )
                                    : "—"}
                            </TableCell>

                            <TableCell>
                                {batch.daysUntilExpiry === null
                                    ? "—"
                                    : batch.daysUntilExpiry < 0
                                        ? (
                                            <span className="font-medium text-red-600">
                                                {Math.abs(
                                                    batch.daysUntilExpiry
                                                )}{" "}
                                                days overdue
                                            </span>
                                        )
                                        : batch.daysUntilExpiry === 0
                                            ? (
                                                <span className="font-medium text-amber-600">
                                                    Today
                                                </span>
                                            )
                                            : (
                                                <span
                                                    className={
                                                        batch.daysUntilExpiry <= 7
                                                            ? "font-medium text-amber-600"
                                                            : ""
                                                    }
                                                >
                                                    {batch.daysUntilExpiry} days
                                                </span>
                                            )}
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-sm">
                                {formatTimestamp(
                                    batch.receivedAt
                                )}
                            </TableCell>

                            <TableCell>
                                <BatchStatusBadge
                                    status={batch.status}
                                />
                            </TableCell>

                            <TableCell>
                                <Link
                                    to={`/batches/${batch.id}`}
                                    className="inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-input px-3 text-xs font-medium hover:bg-accent"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    View Details
                                </Link>
                            </TableCell>

                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
