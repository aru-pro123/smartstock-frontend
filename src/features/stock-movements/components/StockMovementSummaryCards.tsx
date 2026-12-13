
import {
    ArrowDownToLine,
    ArrowUpFromLine,
    ArrowLeftRight,
    Package,
} from "lucide-react"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { formatQuantity } from "@/lib/formatters"

import type {
    StockMovement,
} from "../types/stock-movement.types"

interface StockMovementSummaryCardsProps {
    movements: StockMovement[]
    quantityOnHand: number
    unitOfMeasure?: string
}

export default function StockMovementSummaryCards({
    movements,
    quantityOnHand,
    unitOfMeasure = "",
}: StockMovementSummaryCardsProps) {
    const stockIn = movements
        .filter(
            (movement) => movement.quantityChange > 0
        )
        .reduce(
            (total, movement) =>
                total + movement.quantityChange,
            0
        )

    const stockOut = movements
        .filter(
            (movement) => movement.quantityChange < 0
        )
        .reduce(
            (total, movement) =>
                total + Math.abs(movement.quantityChange),
            0
        )

    const cards = [
        {
            title: "Total Movements",
            value: String(movements.length),
            description: "Recorded inventory transactions",
            icon: ArrowLeftRight,
            color: "text-blue-600",
        },
        {
            title: "Total Stock In",
            value: `${formatQuantity(stockIn)} ${unitOfMeasure}`,
            description: "Receipts, returns and increases",
            icon: ArrowDownToLine,
            color: "text-emerald-600",
        },
        {
            title: "Total Stock Out",
            value: `${formatQuantity(stockOut)} ${unitOfMeasure}`,
            description: "Sales, waste and decreases",
            icon: ArrowUpFromLine,
            color: "text-red-600",
        },
        {
            title: "Current On Hand",
            value: `${formatQuantity(quantityOnHand)} ${unitOfMeasure}`,
            description: "Current physical inventory",
            icon: Package,
            color: "text-slate-600",
        },
    ]

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
                const Icon = card.icon

                return (
                    <Card key={card.title}>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-sm font-medium">
                                {card.title}
                            </CardTitle>

                            <Icon
                                className={`h-5 w-5 ${card.color}`}
                            />
                        </CardHeader>

                        <CardContent>
                            <p className="text-2xl font-bold">
                                {card.value}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                {card.description}
                            </p>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
