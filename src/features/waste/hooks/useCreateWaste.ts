
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query"

import { createWaste } from "../api/waste-api"

export function useCreateWaste() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: createWaste,

        onSuccess: async (waste) => {
            queryClient.setQueryData(
                ["waste", "detail", waste.id],
                waste
            )

            await Promise.all(
                [
                    "waste",
                    "inventory",
                    "batches",
                    "stock-movements",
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
