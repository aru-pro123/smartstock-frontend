
import { useQuery } from "@tanstack/react-query"

import { getBatchesByInventory } from "../api/batch-api"

export function useBatches(inventoryId: number) {
    return useQuery({
        queryKey: ["batches", "inventory", inventoryId],

        queryFn: () =>
            getBatchesByInventory(inventoryId),

        enabled:
            Number.isSafeInteger(inventoryId) &&
            inventoryId > 0,
    })
}
