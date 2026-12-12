
export interface Inventory {
    id: number
    storeId: number
    productId: number
    quantityOnHand: number
    quantityReserved: number
    quantityAvailable: number
    reorderLevel: number
    reorderQuantity: number
    lowStock: boolean
    active: boolean
    createdAt: string
    updatedAt: string
}

export interface InventoryRequest {
    storeId: number
    productId: number
    reorderLevel: number
    reorderQuantity: number
}

export interface InventorySettingsRequest {
    reorderLevel: number
    reorderQuantity: number
}

export interface InventoryStatusRequest {
    active: boolean
}

export type ReservationType = "RESERVE" | "RELEASE"

export interface InventoryReservationRequest {
    quantity: number
    type: ReservationType
}
