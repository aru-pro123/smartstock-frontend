
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query"

import {
    updateInventorySettings,
    updateInventoryStatus,
} from "../api/inventory-api"

import type {
    InventorySettingsRequest,
    InventoryStatusRequest,
} from "../types/inventory.types"

interface UpdateSettingsVariables {
    id: number
    request: InventorySettingsRequest
}

interface UpdateStatusVariables {
    id: number
    request: InventoryStatusRequest
}

export function useUpdateInventorySettings() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            request,
        }: UpdateSettingsVariables) =>
            updateInventorySettings(id, request),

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

export function useUpdateInventoryStatus() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            request,
        }: UpdateStatusVariables) =>
            updateInventoryStatus(id, request),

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
