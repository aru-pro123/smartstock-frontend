
import { useQuery } from "@tanstack/react-query"

import {
    getStockMovementsByInventory,
} from "../api/stock-movement-api"

export function useStockMovements(
    inventoryId: number
) {
    return useQuery({
        queryKey: [
            "stock-movements",
            "inventory",
            inventoryId,
        ],

        queryFn: () =>
            getStockMovementsByInventory(inventoryId),

        enabled:
            Number.isSafeInteger(inventoryId) &&
            inventoryId > 0,
    })
}
