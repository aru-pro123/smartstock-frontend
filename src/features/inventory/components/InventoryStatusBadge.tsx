
import { Badge } from "@/components/ui/badge"

import type { Inventory } from "../types/inventory.types"

interface InventoryStatusBadgeProps {
    inventory: Inventory
}

export default function InventoryStatusBadge({
    inventory,
}: InventoryStatusBadgeProps) {
    if (!inventory.active) {
        return (
            <Badge variant="secondary">
                Inactive
            </Badge>
        )
    }

    if (inventory.quantityAvailable <= 0) {
        return (
            <Badge className="bg-red-100 text-red-800">
                Out of Stock
            </Badge>
        )
    }

    if (inventory.lowStock) {
        return (
            <Badge className="bg-amber-100 text-amber-800">
                Low Stock
            </Badge>
        )
    }

    return (
        <Badge className="bg-emerald-100 text-emerald-800">
            In Stock
        </Badge>
    )
}
