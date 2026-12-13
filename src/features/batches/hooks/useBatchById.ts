
import { useQuery } from "@tanstack/react-query"

import { getBatchById } from "../api/batch-api"

export function useBatchById(id: number) {
    return useQuery({
        queryKey: ["batches", "detail", id],

        queryFn: () => getBatchById(id),

        enabled:
            Number.isSafeInteger(id) &&
            id > 0,
    })
}
