
import { useQuery } from "@tanstack/react-query"

import { getInventoryById } from "../api/inventory-api"

export function useInventoryById(id: number) {
    return useQuery({
        queryKey: ["inventory", "detail", id],
        queryFn: () => getInventoryById(id),
        enabled: Number.isInteger(id) && id > 0,
    })
}
