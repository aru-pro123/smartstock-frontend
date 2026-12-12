
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query"

import {
    adjustInventoryReservation,
} from "../api/inventory-api"

import type {
    InventoryReservationRequest,
} from "../types/inventory.types"

interface ReservationVariables {
    id: number
    request: InventoryReservationRequest
}

export function useInventoryReservation() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            request,
        }: ReservationVariables) =>
            adjustInventoryReservation(id, request),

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
