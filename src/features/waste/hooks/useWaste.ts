
import { useQuery } from "@tanstack/react-query"

import {
    getWasteById,
    getWasteByInventory,
    getWasteByBatch,
    getWasteByStore,
    getWasteSummary,
} from "../api/waste-api"

function isValidId(id: number): boolean {
    return Number.isSafeInteger(id) && id > 0
}

export function useWasteById(id: number) {
    return useQuery({
        queryKey: ["waste", "detail", id],
        queryFn: () => getWasteById(id),
        enabled: isValidId(id),
    })
}

export function useWasteByInventory(
    inventoryId: number
) {
    return useQuery({
        queryKey: [
            "waste",
            "inventory",
            inventoryId,
        ],
        queryFn: () =>
            getWasteByInventory(inventoryId),
        enabled: isValidId(inventoryId),
    })
}

export function useWasteByBatch(batchId: number) {
    return useQuery({
        queryKey: ["waste", "batch", batchId],
        queryFn: () => getWasteByBatch(batchId),
        enabled: isValidId(batchId),
    })
}

export function useWasteByStore(storeId: number) {
    return useQuery({
        queryKey: ["waste", "store", storeId],
        queryFn: () => getWasteByStore(storeId),
        enabled: isValidId(storeId),
    })
}

export function useWasteSummary(storeId: number) {
    return useQuery({
        queryKey: ["waste", "summary", storeId],
        queryFn: () => getWasteSummary(storeId),
        enabled: isValidId(storeId),
    })
}
