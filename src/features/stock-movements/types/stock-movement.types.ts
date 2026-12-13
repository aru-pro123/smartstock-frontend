
export type StockMovementType =
    | "RECEIVE"
    | "SALE"
    | "DAMAGE"
    | "RETURN"
    | "ADJUSTMENT"

export interface StockMovement {
    id: number
    inventoryId: number
    movementType: StockMovementType
    quantityChange: number
    quantityBefore: number
    quantityAfter: number
    referenceNumber: string | null
    reason: string | null
    createdAt: string
}

export interface StockMovementRequest {
    inventoryId: number
    movementType: StockMovementType
    quantity: number
    referenceNumber: string | null
    reason: string | null
    batchNumber: string | null
    manufacturedDate: string | null
    expiryDate: string | null
}
