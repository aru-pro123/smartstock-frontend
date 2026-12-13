
import { apiClient } from "@/lib/api-client"

import type {
    Waste,
    WasteRequest,
    WasteSummary,
} from "../types/waste.types"

export async function createWaste(
    request: WasteRequest
): Promise<Waste> {
    const response = await apiClient.post<Waste>(
        "/waste",
        request
    )

    return response.data
}

export async function getWasteById(
    id: number
): Promise<Waste> {
    const response = await apiClient.get<Waste>(
        `/waste/${id}`
    )

    return response.data
}

export async function getWasteByInventory(
    inventoryId: number
): Promise<Waste[]> {
    const response = await apiClient.get<Waste[]>(
        `/waste/inventory/${inventoryId}`
    )

    return response.data
}

export async function getWasteByBatch(
    batchId: number
): Promise<Waste[]> {
    const response = await apiClient.get<Waste[]>(
        `/waste/batch/${batchId}`
    )

    return response.data
}

export async function getWasteByStore(
    storeId: number
): Promise<Waste[]> {
    const response = await apiClient.get<Waste[]>(
        `/waste/store/${storeId}`
    )

    return response.data
}

export async function getWasteSummary(
    storeId: number
): Promise<WasteSummary> {
    const response = await apiClient.get<WasteSummary>(
        `/waste/store/${storeId}/summary`
    )

    return response.data
}
