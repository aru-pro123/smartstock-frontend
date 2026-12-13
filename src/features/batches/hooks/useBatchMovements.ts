
import { useQuery } from "@tanstack/react-query"

import { getBatchMovements } from "../api/batch-api"

export function useBatchMovements(batchId: number) {
    return useQuery({
        queryKey: ["batches", "movements", batchId],

        queryFn: () =>
            getBatchMovements(batchId),

        enabled:
            Number.isSafeInteger(batchId) &&
            batchId > 0,
    })
}
