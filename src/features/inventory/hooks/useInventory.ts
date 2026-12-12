
import { useQuery } from "@tanstack/react-query"

import { getInventoryByStore } from "../api/inventory-api"

export function useInventory(storeId: number) {
    return useQuery({
        queryKey: ["inventory", "store", storeId],
        queryFn: () => getInventoryByStore(storeId),
        enabled: Number.isInteger(storeId) && storeId > 0,
    })
}
