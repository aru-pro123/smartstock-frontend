
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query"

import { createInventory } from "../api/inventory-api"

export function useCreateInventory() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: createInventory,

        onSuccess: (inventory) => {
            queryClient.setQueryData(
                ["inventory", "detail", inventory.id],
                inventory
            )

            void queryClient.invalidateQueries({
                queryKey: ["inventory"],
            })

            void queryClient.invalidateQueries({
                queryKey: ["store-dashboard", inventory.storeId],
            })
        },
    })
}
