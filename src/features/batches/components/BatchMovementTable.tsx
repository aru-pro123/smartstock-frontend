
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
    BatchMovement,
} from "../types/batch.types"

interface BatchMovementTableProps {
    movements: BatchMovement[]
    unitOfMeasure?: string
}

function formatTimestamp(value: string): string {
    return new Intl.DateTimeFormat("en-CA", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Vancouver",
    }).format(new Date(value))
}

export default function BatchMovementTable({
    movements,
    unitOfMeasure = "",
}: BatchMovementTableProps) {
    const sortedMovements = [...movements].sort(
        (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime() ||
            b.id - a.id
    )

    if (movements.length === 0) {
        return (
            <div className="py-12 text-center">
                <History className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

                <p className="font-medium">
                    No batch movements found
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                    No movement records are available for this batch.
                </p>
            </div>
        )
    }

    return (
        <div className="w-full overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Batch Movement ID</TableHead>
                        <TableHead>Stock Movement ID</TableHead>

                        <TableHead className="text-right">
                            Before
                        </TableHead>

                        <TableHead className="text-right">
                            Change
                        </TableHead>

                        <TableHead className="text-right">
                            After
                        </TableHead>

                        <TableHead>Recorded At</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {sortedMovements.map((movement) => (
                        <TableRow key={movement.id}>
                            <TableCell>
                                #{movement.id}
                            </TableCell>

                            <TableCell className="font-medium">
                                #{movement.stockMovementId}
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
