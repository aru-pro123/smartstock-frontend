
import { History } from "lucide-react"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import { formatQuantity } from "@/lib/formatters"

import type {
    StockMovement,
} from "../types/stock-movement.types"

import StockMovementTypeBadge from "./StockMovementTypeBadge"

interface StockMovementTableProps {
    movements: StockMovement[]
    unitOfMeasure?: string
}

function formatTimestamp(value: string): string {
    return new Intl.DateTimeFormat("en-CA", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Vancouver",
    }).format(new Date(value))
}

export default function StockMovementTable({
    movements,
    unitOfMeasure = "",
}: StockMovementTableProps) {
    if (movements.length === 0) {
        return (
            <div className="py-12 text-center">
                <History className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                <p className="font-medium">
                    No stock movements found
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                    Record a stock movement or adjust your filters.
                </p>
            </div>
        )
    }

    return (
        <div className="w-full overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Movement ID</TableHead>
                        <TableHead>Type</TableHead>

                        <TableHead className="text-right">
                            Before
                        </TableHead>

                        <TableHead className="text-right">
                            Change
                        </TableHead>

                        <TableHead className="text-right">
                            After
                        </TableHead>

                        <TableHead>Reference</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Recorded At</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {movements.map((movement) => (
                        <TableRow key={movement.id}>
                            <TableCell>
                                #{movement.id}
                            </TableCell>

                            <TableCell>
                                <StockMovementTypeBadge
                                    type={movement.movementType}
                                />
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-right">
                                {formatQuantity(
                                    movement.quantityBefore
                                )}{" "}
                                {unitOfMeasure}
                            </TableCell>

                            <TableCell
                                className={`whitespace-nowrap text-right font-semibold ${movement.quantityChange > 0
                                        ? "text-emerald-600"
                                        : movement.quantityChange < 0
                                            ? "text-red-600"
                                            : ""
                                    }`}
                            >
                                {movement.quantityChange > 0
                                    ? "+"
                                    : ""}

                                {formatQuantity(
                                    movement.quantityChange
                                )}{" "}
                                {unitOfMeasure}
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-right font-medium">
                                {formatQuantity(
                                    movement.quantityAfter
                                )}{" "}
                                {unitOfMeasure}
                            </TableCell>

                            <TableCell>
                                {movement.referenceNumber || "—"}
                            </TableCell>

                            <TableCell
                                className="max-w-[200px] truncate text-sm text-muted-foreground"
                                title={movement.reason ?? undefined}
                            >
                                {movement.reason || "—"}
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-sm">
                                {formatTimestamp(
                                    movement.createdAt
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
