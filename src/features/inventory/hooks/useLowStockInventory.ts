
import { useQuery } from "@tanstack/react-query"

import { getLowStockInventory } from "../api/inventory-api"

export function useLowStockInventory(storeId: number) {
    return useQuery({
        queryKey: ["inventory", "low-stock", storeId],
        queryFn: () => getLowStockInventory(storeId),
        enabled: Number.isInteger(storeId) && storeId > 0,
    })
}
