
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query"

import {
    createStockMovement,
} from "../api/stock-movement-api"

export function useCreateStockMovement() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: createStockMovement,

        onSuccess: async (movement) => {
            queryClient.setQueryData(
                [
                    "stock-movements",
                    "detail",
                    movement.id,
                ],
                movement
            )

            await Promise.all(
                [
                    "stock-movements",
                    "inventory",
                    "batches",
                    "store-dashboard",
                    "reports",
                    "replenishment",
                ].map((key) =>
                    queryClient.invalidateQueries({
                        queryKey: [key],
                    })
                )
            )
        },
    })
}
