
import { useState } from "react"
import type { FormEvent } from "react"

import { Link } from "react-router"

import { Button } from "@/components/ui/button"

import {
    formatCurrency,
    formatQuantity,
    formatDate,
} from "@/lib/formatters"

import { useBatches } from "@/features/batches/hooks/useBatches"

import BatchStatusBadge from "@/features/batches/components/BatchStatusBadge"

import type { Inventory } from "@/features/inventory/types/inventory.types"
import type { Product } from "@/features/products/types/product.types"

import {
    WASTE_REASON_LABELS,
} from "../types/waste.types"

import type {
    WasteReason,
    WasteRequest,
} from "../types/waste.types"

interface WasteFormProps {
    inventory: Inventory[]
    products: Product[]
    initialInventoryId?: number
    initialBatchId?: number
    onSubmit: (request: WasteRequest) => Promise<void>
    isSaving: boolean
    error?: string | null
}

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function WasteForm({
    inventory,
    products,
    initialInventoryId,
    initialBatchId,
    onSubmit,
    isSaving,
    error,
}: WasteFormProps) {
    const [inventoryId, setInventoryId] = useState(
        initialInventoryId
            ? String(initialInventoryId)
            : ""
    )

    const [batchId, setBatchId] = useState(
        initialBatchId
            ? String(initialBatchId)
            : ""
    )

    const [selectedWasteReason, setWasteReason] =
        useState<WasteReason | null>(null)

    const [quantity, setQuantity] = useState("")
    const [unitCost, setUnitCost] = useState("")
    const [notes, setNotes] = useState("")

    const [validationError, setValidationError] =
        useState<string | null>(null)

    const productMap = new Map(
        products.map((product) => [
            product.id,
            product,
        ])
    )

    const eligibleInventory = inventory.filter(
        (item) =>
            item.active &&
            productMap.get(item.productId)?.active
    )

    const selectedInventory = eligibleInventory.find(
        (item) => item.id === Number(inventoryId)
    )

    const selectedProduct = selectedInventory
        ? productMap.get(selectedInventory.productId)
        : undefined

    const batchesQuery = useBatches(
        selectedInventory?.id ?? 0
    )

    const batches = batchesQuery.data ?? []

    const availableBatches = batches.filter(
        (batch) => batch.quantityRemaining > 0
    )

    const selectedBatch = availableBatches.find(
        (batch) => batch.id === Number(batchId)
    )

    const isExpired =
        selectedBatch?.status === "EXPIRED"

    const wasteReason: WasteReason =
        selectedWasteReason ??
        (isExpired ? "EXPIRED" : "DAMAGED")

    const maxQuantity =
        selectedInventory && selectedBatch
            ? Math.max(
                0,
                Number(
                    Math.min(
                        selectedBatch.quantityRemaining,
                        selectedInventory.quantityOnHand -
                        selectedInventory.quantityReserved,
                        isExpired
                            ? Infinity
                            : selectedInventory.quantityAvailable
                    ).toFixed(3)
                )
            )
            : 0

    const numericQuantity = Number(quantity)
    const numericUnitCost = Number(unitCost)

    const totalLoss =
        Number.isFinite(numericQuantity) &&
            Number.isFinite(numericUnitCost)
            ? Math.max(
                0,
                numericQuantity * numericUnitCost
            )
            : 0

    function handleInventoryChange(value: string) {
        setInventoryId(value)
        setBatchId("")
        setQuantity("")
        setUnitCost("")
        setWasteReason(null)
        setValidationError(null)
    }

    function handleBatchChange(value: string) {
        setBatchId(value)
        setQuantity("")
        setValidationError(null)

        const batch = availableBatches.find(
            (item) => item.id === Number(value)
        )

        setWasteReason(
            batch?.status === "EXPIRED"
                ? "EXPIRED"
                : "DAMAGED"
        )
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setValidationError(null)

        if (!selectedInventory || !selectedBatch) {
            setValidationError(
                "Select an inventory record and batch."
            )
            return
        }

        if (
            !/^\d{1,9}(\.\d{1,3})?$/.test(quantity) ||
            !Number.isFinite(numericQuantity) ||
            numericQuantity <= 0
        ) {
            setValidationError(
                "Enter a positive quantity with up to 3 decimal places."
            )
            return
        }

        if (numericQuantity > maxQuantity) {
            setValidationError(
                `Quantity cannot exceed ${formatQuantity(maxQuantity)}.`
            )
            return
        }

        if (
            !/^\d{1,8}(\.\d{1,4})?$/.test(unitCost) ||
            !Number.isFinite(numericUnitCost) ||
            numericUnitCost < 0
        ) {
            setValidationError(
                "Enter a non-negative unit cost with up to 4 decimal places."
            )
            return
        }

        if (
            wasteReason === "EXPIRED" &&
            !isExpired
        ) {
            setValidationError(
                "The selected batch has not expired."
            )
            return
        }

        if (
            wasteReason === "OTHER" &&
            !notes.trim()
        ) {
            setValidationError(
                "Notes are required for the Other waste reason."
            )
            return
        }

        if (
            !window.confirm(
                "Record this waste and permanently deduct the selected quantity from stock?"
            )
        ) {
            return
        }

        const request: WasteRequest = {
            batchId: selectedBatch.id,
            wasteReason,
            quantity: numericQuantity,
            unitCost: numericUnitCost,
            notes: notes.trim() || null,
        }

        try {
            await onSubmit(request)
        } catch {
            // Mutation errors are displayed through the error prop.
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >
            {(validationError || error) && (
                <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    {validationError || error}
                </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
                {/* Inventory */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="wasteInventory"
                        className="text-sm font-medium"
                    >
                        Product Inventory *
                    </label>

                    <select
                        id="wasteInventory"
                        value={inventoryId}
                        required
                        disabled={isSaving}
                        onChange={(event) =>
                            handleInventoryChange(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    >
                        <option value="">
                            Select inventory
                        </option>

                        {eligibleInventory.map((item) => {
                            const product = productMap.get(
                                item.productId
                            )

                            return (
                                <option
                                    key={item.id}
                                    value={item.id}
                                >
                                    {product?.name}
                                    {" ("}
                                    {product?.sku}
                                    {")"}
                                </option>
                            )
                        })}
                    </select>
                </div>

                {/* Batch */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="wasteBatch"
                        className="text-sm font-medium"
                    >
                        Inventory Batch *
                    </label>

                    <select
                        id="wasteBatch"
                        value={batchId}
                        required
                        disabled={
                            isSaving ||
                            !selectedInventory ||
                            batchesQuery.isPending ||
                            batchesQuery.isError
                        }
                        onChange={(event) =>
                            handleBatchChange(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    >
                        <option value="">
                            Select batch
                        </option>

                        {availableBatches.map((batch) => (
                            <option
                                key={batch.id}
                                value={batch.id}
                            >
                                {batch.batchNumber}
                                {" — "}
                                {formatQuantity(
                                    batch.quantityRemaining
                                )}
                                {" "}
                                {selectedProduct?.unitOfMeasure}
                                {" — "}
                                {batch.status}
                            </option>
                        ))}
                    </select>

                    {batchesQuery.isError && (
                        <p className="text-sm text-red-600">
                            Unable to load batches.
                        </p>
                    )}

                    {selectedInventory &&
                        batchesQuery.isSuccess &&
                        availableBatches.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                No batches with remaining stock.
                            </p>
                        )}
                </div>

                {/* Selected batch information */}

                {selectedBatch && (
                    <div className="space-y-3 rounded-lg border bg-muted/30 p-4 sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold">
                                {selectedBatch.batchNumber}
                            </h3>

                            <BatchStatusBadge
                                status={selectedBatch.status}
                            />
                        </div>

                        <div className="grid gap-4 text-sm sm:grid-cols-3">
                            <div>
                                <p className="text-muted-foreground">
                                    Remaining Quantity
                                </p>

                                <p className="font-medium">
                                    {formatQuantity(
                                        selectedBatch.quantityRemaining
                                    )}{" "}
                                    {selectedProduct?.unitOfMeasure}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Expiry Date
                                </p>

                                <p className="font-medium">
                                    {selectedBatch.expiryDate
                                        ? formatDate(
                                            selectedBatch.expiryDate
                                        )
                                        : "No expiry"}
                                </p>
                            </div>

                            <div>
                                <p className="text-muted-foreground">
                                    Maximum Deductible
                                </p>

                                <p className="font-medium">
                                    {formatQuantity(maxQuantity)}
                                    {" "}
                                    {selectedProduct?.unitOfMeasure}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Waste reason */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="wasteReason"
                        className="text-sm font-medium"
                    >
                        Waste Reason *
                    </label>

                    <select
                        id="wasteReason"
                        value={wasteReason}
                        required
                        disabled={isSaving}
                        onChange={(event) =>
                            setWasteReason(
                                event.target.value as WasteReason
                            )
                        }
                        className={inputClass}
                    >
                        {Object.entries(
                            WASTE_REASON_LABELS
                        ).map(([value, label]) => (
                            <option
                                key={value}
                                value={value}
                                disabled={
                                    value === "EXPIRED" &&
                                    !isExpired
                                }
                            >
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Quantity */}

                <div className="space-y-2">
                    <label
                        htmlFor="wasteQuantity"
                        className="text-sm font-medium"
                    >
                        Waste Quantity *
                        {selectedProduct
                            ? ` (${selectedProduct.unitOfMeasure})`
                            : ""}
                    </label>

                    <input
                        id="wasteQuantity"
                        type="number"
                        min="0.001"
                        max={maxQuantity}
                        step="0.001"
                        value={quantity}
                        required
                        disabled={
                            isSaving ||
                            !selectedBatch ||
                            maxQuantity <= 0
                        }
                        placeholder="Enter quantity"
                        onChange={(event) =>
                            setQuantity(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />

                    {selectedBatch && (
                        <button
                            type="button"
                            disabled={
                                isSaving ||
                                maxQuantity <= 0
                            }
                            onClick={() =>
                                setQuantity(
                                    String(maxQuantity)
                                )
                            }
                            className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
                        >
                            Use maximum deductible quantity
                        </button>
                    )}
                </div>

                {/* Unit cost */}

                <div className="space-y-2">
                    <label
                        htmlFor="wasteUnitCost"
                        className="text-sm font-medium"
                    >
                        Unit Cost (CAD) *
                    </label>

                    <input
                        id="wasteUnitCost"
                        type="number"
                        min="0"
                        max="99999999.9999"
                        step="0.0001"
                        value={unitCost}
                        required
                        disabled={isSaving}
                        placeholder="2.50"
                        onChange={(event) =>
                            setUnitCost(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />

                    <p className="text-xs text-muted-foreground">
                        Actual acquisition cost per unit,
                        not the selling price.
                    </p>
                </div>

                {/* Notes */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="wasteNotes"
                        className="text-sm font-medium"
                    >
                        Notes
                        {wasteReason === "OTHER"
                            ? " *"
                            : ""}
                    </label>

                    <textarea
                        id="wasteNotes"
                        rows={3}
                        value={notes}
                        maxLength={500}
                        required={wasteReason === "OTHER"}
                        disabled={isSaving}
                        placeholder="Describe the reason for disposal..."
                        onChange={(event) =>
                            setNotes(
                                event.target.value
                            )
                        }
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />

                    <p className="text-xs text-muted-foreground">
                        {notes.length}/500 characters
                    </p>
                </div>
            </div>

            {/* Financial impact */}

            <div className="space-y-4 rounded-lg border border-red-200 bg-red-50 p-4">
                <h3 className="text-sm font-semibold text-red-900">
                    Waste Impact Preview
                </h3>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                        <p className="text-xs text-red-700">
                            Quantity Deducted
                        </p>

                        <p className="mt-1 text-xl font-semibold text-red-900">
                            {formatQuantity(
                                Number.isFinite(numericQuantity)
                                    ? Math.max(0, numericQuantity)
                                    : 0
                            )}{" "}
                            {selectedProduct?.unitOfMeasure}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-red-700">
                            Estimated Financial Loss
                        </p>

                        <p className="mt-1 text-xl font-semibold text-red-900">
                            {formatCurrency(totalLoss)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-red-700">
                            Projected On Hand
                        </p>

                        <p className="mt-1 text-xl font-semibold text-red-900">
                            {formatQuantity(
                                (selectedInventory?.quantityOnHand ?? 0) -
                                (
                                    Number.isFinite(numericQuantity)
                                        ? Math.max(0, numericQuantity)
                                        : 0
                                )
                            )}
                        </p>
                    </div>
                </div>

                <p className="text-xs text-red-700">
                    Recording waste deducts physical stock
                    and creates a permanent audit record.
                    Final quantities and loss are calculated
                    by the backend.
                </p>
            </div>

            {/* Actions */}

            <div className="flex justify-end gap-3 border-t pt-5">
                <Link
                    to="/waste"
                    className="inline-flex h-9 items-center justify-center rounded-md border border-input px-4 text-sm font-medium hover:bg-accent"
                >
                    Cancel
                </Link>

                <Button
                    type="submit"
                    variant="destructive"
                    disabled={
                        isSaving ||
                        !selectedBatch ||
                        !batchesQuery.isSuccess ||
                        maxQuantity <= 0
                    }
                >
                    {isSaving
                        ? "Recording Waste..."
                        : "Record Waste"}
                </Button>
            </div>
        </form>
    )
}
