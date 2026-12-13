
import {
    Trash2,
    DollarSign,
    CalendarX,
    PackageX,
} from "lucide-react"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { formatCurrency } from "@/lib/formatters"

import type { WasteSummary } from "../types/waste.types"

interface WasteSummaryCardsProps {
    summary: WasteSummary
}

export default function WasteSummaryCards({
    summary,
}: WasteSummaryCardsProps) {
    const expired = summary.breakdown.find(
        (item) => item.wasteReason === "EXPIRED"
    )

    const damaged = summary.breakdown.find(
        (item) => item.wasteReason === "DAMAGED"
    )

    const cards = [
        {
            title: "Total Waste Records",
            value: String(summary.totalRecords),
            description: "All recorded waste events",
            icon: Trash2,
            color: "text-slate-600",
        },
        {
            title: "Total Financial Loss",
            value: formatCurrency(
                summary.totalLoss,
                summary.currency
            ),
            description: "Cumulative waste cost",
            icon: DollarSign,
            color: "text-red-600",
        },
        {
            title: "Expired Stock Loss",
            value: formatCurrency(
                expired?.totalLoss ?? 0,
                summary.currency
            ),
            description: `${expired?.recordCount ?? 0} waste records`,
            icon: CalendarX,
            color: "text-amber-600",
        },
        {
            title: "Damaged Stock Loss",
            value: formatCurrency(
                damaged?.totalLoss ?? 0,
                summary.currency
            ),
            description: `${damaged?.recordCount ?? 0} waste records`,
            icon: PackageX,
            color: "text-orange-600",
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
