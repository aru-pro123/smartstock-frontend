
import {
    Boxes,
    PackageCheck,
    CalendarClock,
    CalendarX,
} from "lucide-react"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import type { Batch } from "../types/batch.types"

interface BatchSummaryCardsProps {
    batches: Batch[]
}

export default function BatchSummaryCards({
    batches,
}: BatchSummaryCardsProps) {
    const cards = [
        {
            title: "Total Batches",
            value: batches.length,
            icon: Boxes,
            color: "text-blue-600",
        },
        {
            title: "Sellable Batches",
            value: batches.filter(
                (batch) =>
                    batch.quantityRemaining > 0 &&
                    batch.status !== "EXPIRED" &&
                    batch.status !== "DEPLETED"
            ).length,
            icon: PackageCheck,
            color: "text-emerald-600",
        },
        {
            title: "Expiring Soon",
            value: batches.filter(
                (batch) =>
                    batch.status === "EXPIRING_SOON"
            ).length,
            icon: CalendarClock,
            color: "text-amber-600",
        },
        {
            title: "Expired Batches",
            value: batches.filter(
                (batch) => batch.status === "EXPIRED"
            ).length,
            icon: CalendarX,
            color: "text-red-600",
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
                            <div className="text-2xl font-bold">
                                {card.value}
                            </div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
