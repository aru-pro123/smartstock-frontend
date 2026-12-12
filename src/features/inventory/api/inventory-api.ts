
import { apiClient } from "@/lib/api-client"

import type {
    Inventory,
    InventoryRequest,
    InventorySettingsRequest,
    InventoryStatusRequest,
    InventoryReservationRequest,
} from "../types/inventory.types"

export async function getInventoryByStore(
    storeId: number
): Promise<Inventory[]> {
    const response = await apiClient.get<Inventory[]>(
        `/inventory/store/${storeId}`
    )

    return response.data
}

export async function getInventoryById(
    id: number
): Promise<Inventory> {
    const response = await apiClient.get<Inventory>(
        `/inventory/${id}`
    )

    return response.data
}

export async function getLowStockInventory(
    storeId: number
): Promise<Inventory[]> {
    const response = await apiClient.get<Inventory[]>(
        `/inventory/store/${storeId}/low-stock`
    )

    return response.data
}

export async function createInventory(
    request: InventoryRequest
): Promise<Inventory> {
    const response = await apiClient.post<Inventory>(
        "/inventory",
        request
    )

    return response.data
}

export async function updateInventorySettings(
    id: number,
    request: InventorySettingsRequest
): Promise<Inventory> {
    const response = await apiClient.put<Inventory>(
        `/inventory/${id}`,
        request
    )

    return response.data
}

export async function updateInventoryStatus(
    id: number,
    request: InventoryStatusRequest
): Promise<Inventory> {
    const response = await apiClient.patch<Inventory>(
        `/inventory/${id}/status`,
        request
    )

    return response.data
}

export async function adjustInventoryReservation(
    id: number,
    request: InventoryReservationRequest
): Promise<Inventory> {
    const response = await apiClient.patch<Inventory>(
        `/inventory/${id}/reservation`,
        request
    )

    return response.data
}
