
export type WasteReason =
    | "EXPIRED"
    | "DAMAGED"
    | "SPOILAGE"
    | "QUALITY_ISSUE"
    | "TEMPERATURE_ABUSE"
    | "CONTAMINATION"
    | "OTHER"

export interface Waste {
    id: number
    inventoryId: number
    batchId: number
    stockMovementId: number
    wasteReason: WasteReason
    quantity: number
    unitCost: number
    totalLoss: number
    notes: string | null
    createdAt: string
}

export interface WasteRequest {
    batchId: number
    wasteReason: WasteReason
    quantity: number
    unitCost: number
    notes: string | null
}

export interface WasteReasonSummary {
    wasteReason: WasteReason
    recordCount: number
    totalQuantity: number
    totalLoss: number
}

export interface WasteSummary {
    storeId: number
    currency: string
    totalRecords: number
    totalQuantity: number
    totalLoss: number
    breakdown: WasteReasonSummary[]
}

export const WASTE_REASON_LABELS: Record<
    WasteReason,
    string
> = {
    EXPIRED: "Expired",
    DAMAGED: "Damaged",
    SPOILAGE: "Spoilage",
    QUALITY_ISSUE: "Quality Issue",
    TEMPERATURE_ABUSE: "Temperature Abuse",
    CONTAMINATION: "Contamination",
    OTHER: "Other",
}
