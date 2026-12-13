
import { apiClient } from "@/lib/api-client"

import type {
    StockMovement,
    StockMovementRequest,
} from "../types/stock-movement.types"

export async function createStockMovement(
    request: StockMovementRequest
): Promise<StockMovement> {
    const response =
        await apiClient.post<StockMovement>(
            "/stock-movements",
            request
        )

    return response.data
}

export async function getStockMovementById(
    id: number
): Promise<StockMovement> {
    const response =
        await apiClient.get<StockMovement>(
            `/stock-movements/${id}`
        )

    return response.data
}

export async function getStockMovementsByInventory(
    inventoryId: number
): Promise<StockMovement[]> {
    const response =
        await apiClient.get<StockMovement[]>(
            `/stock-movements/inventory/${inventoryId}`
        )

    return response.data
}
