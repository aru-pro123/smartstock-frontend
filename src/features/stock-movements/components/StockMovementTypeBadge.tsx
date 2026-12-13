
import { Badge } from "@/components/ui/badge"

import type {
    StockMovementType,
} from "../types/stock-movement.types"

interface StockMovementTypeBadgeProps {
    type: StockMovementType
}

const movementStyles: Record<
    StockMovementType,
    { label: string; className: string }
> = {
    RECEIVE: {
        label: "Received",
        className: "bg-emerald-100 text-emerald-800",
    },
    SALE: {
        label: "Sale",
        className: "bg-blue-100 text-blue-800",
    },
    RETURN: {
        label: "Return",
        className: "bg-purple-100 text-purple-800",
    },
    DAMAGE: {
        label: "Damage / Waste",
        className: "bg-red-100 text-red-800",
    },
    ADJUSTMENT: {
        label: "Adjustment",
        className: "bg-amber-100 text-amber-800",
    },
}

export default function StockMovementTypeBadge({
    type,
}: StockMovementTypeBadgeProps) {
    const style = movementStyles[type]

    return (
        <Badge className={style.className}>
            {style.label}
        </Badge>
    )
}
