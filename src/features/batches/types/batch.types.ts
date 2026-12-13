
export type BatchStatus =
    | "AVAILABLE"
    | "EXPIRING_SOON"
    | "EXPIRED"
    | "DEPLETED"
    | "NO_EXPIRY"

export interface Batch {
    id: number
    inventoryId: number
    batchNumber: string
    quantityReceived: number
    quantityRemaining: number
    manufacturedDate: string | null
    expiryDate: string | null
    daysUntilExpiry: number | null
    status: BatchStatus
    receivedAt: string
    createdAt: string
    updatedAt: string
}

export interface BatchReceiveRequest {
    inventoryId: number
    batchNumber: string
    quantity: number
    manufacturedDate: string | null
    expiryDate: string | null
    referenceNumber: string | null
    reason: string | null
}

export interface BatchMovement {
    id: number
    batchId: number
    stockMovementId: number
    quantityChange: number
    quantityBefore: number
    quantityAfter: number
    createdAt: string
}
