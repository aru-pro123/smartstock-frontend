
import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query"

import { receiveBatch } from "../api/batch-api"

export function useReceiveBatch() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: receiveBatch,

        onSuccess: async (batch) => {
            queryClient.setQueryData(
                ["batches", "detail", batch.id],
                batch
            )

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["batches"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["inventory"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["store-dashboard"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["stock-movements"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["reports"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["replenishment"],
                }),
            ])
        },
    })
}
