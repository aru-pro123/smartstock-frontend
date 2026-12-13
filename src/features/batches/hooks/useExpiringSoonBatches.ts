
import { useQuery } from "@tanstack/react-query"

import { getExpiringSoonBatches } from "../api/batch-api"

export function useExpiringSoonBatches(
    storeId: number,
    days: number = 7
) {
    return useQuery({
        queryKey: [
            "batches",
            "expiring-soon",
            storeId,
            days,
        ],

        queryFn: () =>
            getExpiringSoonBatches(storeId, days),

        enabled:
            Number.isSafeInteger(storeId) &&
            storeId > 0 &&
            Number.isInteger(days) &&
            days >= 0 &&
            days <= 365,
    })
}
