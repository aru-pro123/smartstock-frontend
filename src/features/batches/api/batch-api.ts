
import { apiClient } from "@/lib/api-client"

import type {
    Batch,
    BatchReceiveRequest,
    BatchMovement,
} from "../types/batch.types"

export async function receiveBatch(
    request: BatchReceiveRequest
): Promise<Batch> {
    const response = await apiClient.post<Batch>(
        "/batches/receive",
        request
    )

    return response.data
}

export async function getBatchById(
    id: number
): Promise<Batch> {
    const response = await apiClient.get<Batch>(
        `/batches/${id}`
    )

    return response.data
}

export async function getBatchesByInventory(
    inventoryId: number
): Promise<Batch[]> {
    const response = await apiClient.get<Batch[]>(
        `/batches/inventory/${inventoryId}`
    )

    return response.data
}

export async function getExpiringSoonBatches(
    storeId: number,
    days: number = 7
): Promise<Batch[]> {
    const response = await apiClient.get<Batch[]>(
        `/batches/store/${storeId}/expiring-soon`,
        {
            params: { days },
        }
    )

    return response.data
}

export async function getExpiredBatches(
    storeId: number
): Promise<Batch[]> {
    const response = await apiClient.get<Batch[]>(
        `/batches/store/${storeId}/expired`
    )

    return response.data
}

export async function getBatchMovements(
    batchId: number
): Promise<BatchMovement[]> {
    const response = await apiClient.get<BatchMovement[]>(
        `/batches/${batchId}/movements`
    )

    return response.data
}
