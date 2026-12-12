
import {
    Boxes,
    PackageCheck,
    AlertTriangle,
    PackageX,
} from "lucide-react"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import type { Inventory } from "../types/inventory.types"

interface InventorySummaryCardsProps {
    inventory: Inventory[]
}

export default function InventorySummaryCards({
    inventory,
}: InventorySummaryCardsProps) {
    const cards = [
        {
            title: "Inventory Records",
            value: inventory.length,
            icon: Boxes,
            color: "text-blue-600",
        },
        {
            title: "Active Inventory",
            value: inventory.filter((item) => item.active).length,
            icon: PackageCheck,
            color: "text-emerald-600",
        },
        {
            title: "Low Stock",
            value: inventory.filter(
                (item) => item.active && item.lowStock
            ).length,
            icon: AlertTriangle,
            color: "text-amber-600",
        },
        {
            title: "Out of Stock",
            value: inventory.filter(
                (item) =>
                    item.active && item.quantityAvailable <= 0
            ).length,
            icon: PackageX,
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
