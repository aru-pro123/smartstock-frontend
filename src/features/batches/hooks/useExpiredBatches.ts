
import { useQuery } from "@tanstack/react-query"

import { getExpiredBatches } from "../api/batch-api"

export function useExpiredBatches(storeId: number) {
    return useQuery({
        queryKey: ["batches", "expired", storeId],

        queryFn: () =>
            getExpiredBatches(storeId),

        enabled:
            Number.isSafeInteger(storeId) &&
            storeId > 0,
    })
}
