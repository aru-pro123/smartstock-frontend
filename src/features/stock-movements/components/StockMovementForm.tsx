
import { useState } from "react"
import type { FormEvent } from "react"

import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { formatQuantity } from "@/lib/formatters"

import { useBatches } from "@/features/batches/hooks/useBatches"

import type { Inventory } from "@/features/inventory/types/inventory.types"
import type { Product } from "@/features/products/types/product.types"

import type {
    StockMovementRequest,
} from "../types/stock-movement.types"

type Operation =
    | "SALE"
    | "RETURN"
    | "ADJUSTMENT_IN"
    | "ADJUSTMENT_OUT"

interface StockMovementFormProps {
    inventory: Inventory[]
    products: Product[]
    initialInventoryId?: number
    onSubmit: (
        request: StockMovementRequest
    ) => Promise<void>
    isSaving: boolean
    error?: string | null
}

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function StockMovementForm({
    inventory,
    products,
    initialInventoryId,
    onSubmit,
    isSaving,
    error,
}: StockMovementFormProps) {
    const [inventoryId, setInventoryId] = useState(
        initialInventoryId
            ? String(initialInventoryId)
            : ""
    )

    const [operation, setOperation] =
        useState<Operation>("SALE")

    const [quantity, setQuantity] = useState("")
    const [batchNumber, setBatchNumber] = useState("")
    const [manufacturedDate, setManufacturedDate] =
        useState("")
    const [expiryDate, setExpiryDate] = useState("")
    const [referenceNumber, setReferenceNumber] =
        useState("")
    const [reason, setReason] = useState("")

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

    const remainingBatches = batches.filter(
        (batch) => batch.quantityRemaining > 0
    )

    const selectedBatch = batches.find(
        (batch) => batch.batchNumber === batchNumber
    )

    const isIncrease =
        operation === "RETURN" ||
        operation === "ADJUSTMENT_IN"

    const isSale = operation === "SALE"

    const isAdjustmentOut =
        operation === "ADJUSTMENT_OUT"

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Vancouver",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date())

    const numericQuantity = Number(quantity)

    const maxQuantity = !selectedInventory
        ? 0
        : isSale
            ? selectedInventory.quantityAvailable
            : isAdjustmentOut
                ? Math.max(
                    0,
                    Math.min(
                        selectedBatch?.quantityRemaining ?? 0,
                        selectedInventory.quantityOnHand -
                        selectedInventory.quantityReserved,
                        selectedBatch?.status === "EXPIRED"
                            ? Infinity
                            : selectedInventory.quantityAvailable
                    )
                )
                : Math.max(
                    0,
                    Number(
                        (
                            999999999.999 -
                            selectedInventory.quantityOnHand
                        ).toFixed(3)
                    )
                )

    const projectedQuantity =
        selectedInventory && Number.isFinite(numericQuantity)
            ? selectedInventory.quantityOnHand +
            (isIncrease
                ? numericQuantity
                : -numericQuantity)
            : 0

    function resetOperationFields() {
        setQuantity("")
        setBatchNumber("")
        setManufacturedDate("")
        setExpiryDate("")
        setValidationError(null)
    }

    function handleInventoryChange(value: string) {
        setInventoryId(value)
        resetOperationFields()
    }

    function handleOperationChange(value: Operation) {
        setOperation(value)
        resetOperationFields()
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setValidationError(null)

        if (!selectedInventory || !selectedProduct) {
            setValidationError(
                "Select an active inventory record."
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

        if (!isSale && !batchNumber.trim()) {
            setValidationError(
                "Batch number is required."
            )
            return
        }

        if (
            isIncrease &&
            batches.some(
                (batch) =>
                    batch.batchNumber === batchNumber.trim()
            )
        ) {
            setValidationError(
                "Batch number already exists. Enter a new batch number."
            )
            return
        }

        if (
            isAdjustmentOut &&
            (!selectedBatch ||
                selectedBatch.quantityRemaining <= 0)
        ) {
            setValidationError(
                "Select a batch with remaining stock."
            )
            return
        }

        if (isIncrease) {
            if (
                selectedProduct.perishable &&
                !expiryDate
            ) {
                setValidationError(
                    "Expiry date is required for perishable products."
                )
                return
            }

            if (
                manufacturedDate &&
                manufacturedDate > today
            ) {
                setValidationError(
                    "Manufactured date cannot be in the future."
                )
                return
            }

            if (
                expiryDate &&
                expiryDate < today
            ) {
                setValidationError(
                    "Cannot add already expired stock."
                )
                return
            }

            if (
                manufacturedDate &&
                expiryDate &&
                expiryDate < manufacturedDate
            ) {
                setValidationError(
                    "Expiry date cannot precede manufactured date."
                )
                return
            }
        }

        if (
            (operation === "ADJUSTMENT_IN" ||
                operation === "ADJUSTMENT_OUT") &&
            !reason.trim()
        ) {
            setValidationError(
                "Provide a reason for the stock adjustment."
            )
            return
        }

        const request: StockMovementRequest = {
            inventoryId: selectedInventory.id,

            movementType:
                operation === "ADJUSTMENT_IN" ||
                    operation === "ADJUSTMENT_OUT"
                    ? "ADJUSTMENT"
                    : operation,

            quantity:
                isAdjustmentOut
                    ? -numericQuantity
                    : numericQuantity,

            batchNumber:
                isSale
                    ? null
                    : batchNumber.trim(),

            manufacturedDate:
                isIncrease
                    ? manufacturedDate || null
                    : null,

            expiryDate:
                isIncrease
                    ? expiryDate || null
                    : null,

            referenceNumber:
                referenceNumber.trim() || null,

            reason:
                reason.trim() || null,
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
                        htmlFor="movementInventory"
                        className="text-sm font-medium"
                    >
                        Product Inventory *
                    </label>

                    <select
                        id="movementInventory"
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

                {/* Operation */}

                <div className="space-y-2">
                    <label
                        htmlFor="movementOperation"
                        className="text-sm font-medium"
                    >
                        Movement Type *
                    </label>

                    <select
                        id="movementOperation"
                        value={operation}
                        disabled={isSaving}
                        onChange={(event) =>
                            handleOperationChange(
                                event.target.value as Operation
                            )
                        }
                        className={inputClass}
                    >
                        <option value="SALE">
                            Sale
                        </option>

                        <option value="RETURN">
                            Customer Return
                        </option>

                        <option value="ADJUSTMENT_IN">
                            Positive Adjustment
                        </option>

                        <option value="ADJUSTMENT_OUT">
                            Negative Adjustment
                        </option>
                    </select>
                </div>

                {/* Quantity */}

                <div className="space-y-2">
                    <label
                        htmlFor="movementQuantity"
                        className="text-sm font-medium"
                    >
                        Quantity *
                        {selectedProduct
                            ? ` (${selectedProduct.unitOfMeasure})`
                            : ""}
                    </label>

                    <input
                        id="movementQuantity"
                        type="number"
                        min="0.001"
                        max={maxQuantity}
                        step="0.001"
                        value={quantity}
                        required
                        disabled={
                            isSaving ||
                            !selectedInventory ||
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

                    {!isIncrease && selectedInventory && (
                        <p className="text-xs text-muted-foreground">
                            Maximum:{" "}
                            {formatQuantity(maxQuantity)}{" "}
                            {selectedProduct?.unitOfMeasure}
                        </p>
                    )}
                </div>

                {/* Sale allocation information */}

                {isSale && (
                    <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700 sm:col-span-2">
                        Stock will be deducted automatically
                        using FEFO (First Expired, First Out).
                        Expired stock is excluded from sales.
                    </div>
                )}

                {/* Existing batch selection */}

                {isAdjustmentOut && (
                    <div className="space-y-2 sm:col-span-2">
                        <label
                            htmlFor="existingBatch"
                            className="text-sm font-medium"
                        >
                            Select Batch *
                        </label>

                        <select
                            id="existingBatch"
                            value={batchNumber}
                            required
                            disabled={
                                isSaving ||
                                !selectedInventory ||
                                batchesQuery.isPending ||
                                batchesQuery.isError
                            }
                            onChange={(event) =>
                                setBatchNumber(
                                    event.target.value
                                )
                            }
                            className={inputClass}
                        >
                            <option value="">
                                Select existing batch
                            </option>

                            {remainingBatches.map((batch) => (
                                <option
                                    key={batch.id}
                                    value={batch.batchNumber}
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

                        {selectedBatch && (
                            <p className="text-xs text-muted-foreground">
                                Remaining batch quantity:{" "}
                                {formatQuantity(
                                    selectedBatch.quantityRemaining
                                )}
                            </p>
                        )}
                    </div>
                )}

                {/* New batch information */}

                {isIncrease && (
                    <>
                        <div className="space-y-2 sm:col-span-2">
                            <label
                                htmlFor="newMovementBatch"
                                className="text-sm font-medium"
                            >
                                New Batch Number *
                            </label>

                            <input
                                id="newMovementBatch"
                                value={batchNumber}
                                maxLength={100}
                                required
                                disabled={isSaving}
                                placeholder="RETURN-001"
                                onChange={(event) =>
                                    setBatchNumber(
                                        event.target.value
                                    )
                                }
                                className={inputClass}
                            />

                            <p className="text-xs text-muted-foreground">
                                Enter a unique batch number.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="movementManufacturedDate"
                                className="text-sm font-medium"
                            >
                                Manufactured Date
                            </label>

                            <input
                                id="movementManufacturedDate"
                                type="date"
                                max={today}
                                value={manufacturedDate}
                                disabled={isSaving}
                                onChange={(event) =>
                                    setManufacturedDate(
                                        event.target.value
                                    )
                                }
                                className={inputClass}
                            />
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="movementExpiryDate"
                                className="text-sm font-medium"
                            >
                                Expiry Date
                                {selectedProduct?.perishable
                                    ? " *"
                                    : ""}
                            </label>

                            <input
                                id="movementExpiryDate"
                                type="date"
                                min={today}
                                value={expiryDate}
                                required={
                                    selectedProduct?.perishable ??
                                    false
                                }
                                disabled={isSaving}
                                onChange={(event) =>
                                    setExpiryDate(
                                        event.target.value
                                    )
                                }
                                className={inputClass}
                            />
                        </div>
                    </>
                )}

                {/* Reference */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="movementReference"
                        className="text-sm font-medium"
                    >
                        Reference Number
                    </label>

                    <input
                        id="movementReference"
                        value={referenceNumber}
                        maxLength={100}
                        disabled={isSaving}
                        placeholder="SALE-001"
                        onChange={(event) =>
                            setReferenceNumber(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />
                </div>

                {/* Reason */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="movementReason"
                        className="text-sm font-medium"
                    >
                        Reason / Notes
                        {operation.startsWith("ADJUSTMENT")
                            ? " *"
                            : ""}
                    </label>

                    <textarea
                        id="movementReason"
                        rows={3}
                        value={reason}
                        maxLength={500}
                        required={
                            operation.startsWith("ADJUSTMENT")
                        }
                        disabled={isSaving}
                        placeholder="Enter movement details"
                        onChange={(event) =>
                            setReason(
                                event.target.value
                            )
                        }
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                </div>
            </div>

            {/* Stock preview */}

            {selectedInventory && (
                <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                    <h3 className="text-sm font-semibold">
                        Stock Movement Preview
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Current On Hand
                            </p>

                            <p className="mt-1 text-xl font-semibold">
                                {formatQuantity(
                                    selectedInventory.quantityOnHand
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Reserved
                            </p>

                            <p className="mt-1 text-xl font-semibold">
                                {formatQuantity(
                                    selectedInventory.quantityReserved
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Quantity Change
                            </p>

                            <p
                                className={`mt-1 text-xl font-semibold ${isIncrease
                                        ? "text-emerald-600"
                                        : "text-red-600"
                                    }`}
                            >
                                {isIncrease ? "+" : "-"}
                                {formatQuantity(
                                    Number.isFinite(numericQuantity)
                                        ? numericQuantity
                                        : 0
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Projected On Hand
                            </p>

                            <p className="mt-1 text-xl font-semibold">
                                {formatQuantity(
                                    projectedQuantity
                                )}
                            </p>
                        </div>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        Unit: {selectedProduct?.unitOfMeasure}.
                        Final quantities are validated by the backend.
                    </p>
                </div>
            )}

            {/* Actions */}

            <div className="flex justify-end gap-3 border-t pt-5">
                <Link
                    to={
                        selectedInventory
                            ? `/batches?inventoryId=${selectedInventory.id}`
                            : "/batches"
                    }
                    className="inline-flex h-9 items-center justify-center rounded-md border border-input px-4 text-sm font-medium hover:bg-accent"
                >
                    Cancel
                </Link>

                <Button
                    type="submit"
                    disabled={
                        isSaving ||
                        !selectedInventory ||
                        maxQuantity <= 0 ||
                        (isAdjustmentOut &&
                            !selectedBatch) ||
                        (!isSale &&
                            !batchesQuery.isSuccess)
                    }
                >
                    {isSaving
                        ? "Recording Movement..."
                        : "Record Movement"}
                </Button>
            </div>
        </form>
    )
}
