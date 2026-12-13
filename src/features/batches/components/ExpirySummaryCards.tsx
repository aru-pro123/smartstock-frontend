
import {
    CalendarX,
    CalendarClock,
    Package,
    AlertTriangle,
} from "lucide-react"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import type { Batch } from "../types/batch.types"

interface ExpirySummaryCardsProps {
    expiredBatches: Batch[]
    expiringBatches: Batch[]
    days: number
}

export default function ExpirySummaryCards({
    expiredBatches,
    expiringBatches,
    days,
}: ExpirySummaryCardsProps) {
    const affectedInventory = new Set(
        [...expiredBatches, ...expiringBatches].map(
            (batch) => batch.inventoryId
        )
    )

    const expiringToday = expiringBatches.filter(
        (batch) => batch.daysUntilExpiry === 0
    ).length

    const cards = [
        {
            title: "Expired Batches",
            value: expiredBatches.length,
            description: "Require stock review",
            icon: CalendarX,
            color: "text-red-600",
        },
        {
            title: "Expiring Soon",
            value: expiringBatches.length,
            description: `Within ${days} days`,
            icon: CalendarClock,
            color: "text-amber-600",
        },
        {
            title: "Expiring Today",
            value: expiringToday,
            description: "Immediate attention",
            icon: AlertTriangle,
            color: "text-orange-600",
        },
        {
            title: "Affected Products",
            value: affectedInventory.size,
            description: "Unique inventory records",
            icon: Package,
            color: "text-blue-600",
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
