
import { useState } from "react"
import type { FormEvent } from "react"

import { Link } from "react-router"

import { Button } from "@/components/ui/button"

import type { Inventory } from "@/features/inventory/types/inventory.types"
import type { Product } from "@/features/products/types/product.types"

import type { BatchReceiveRequest } from "../types/batch.types"

interface ReceiveBatchFormProps {
    inventory: Inventory[]
    products: Product[]
    initialInventoryId?: number
    onSubmit: (request: BatchReceiveRequest) => Promise<void>
    isSaving: boolean
    error?: string | null
}

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function ReceiveBatchForm({
    inventory,
    products,
    initialInventoryId,
    onSubmit,
    isSaving,
    error,
}: ReceiveBatchFormProps) {
    const [inventoryId, setInventoryId] = useState(
        initialInventoryId
            ? String(initialInventoryId)
            : ""
    )

    const [batchNumber, setBatchNumber] = useState("")
    const [quantity, setQuantity] = useState("")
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

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Vancouver",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date())

    function handleInventoryChange(value: string) {
        setInventoryId(value)
        setManufacturedDate("")
        setExpiryDate("")
        setValidationError(null)
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setValidationError(null)

        if (!selectedInventory || !selectedProduct) {
            setValidationError(
                "Please select an active inventory record."
            )
            return
        }

        if (
            !batchNumber.trim() ||
            batchNumber.trim().length > 100
        ) {
            setValidationError(
                "Enter a valid batch number."
            )
            return
        }

        const numericQuantity = Number(quantity)

        if (
            !/^\d{1,9}(\.\d{1,3})?$/.test(quantity) ||
            !Number.isFinite(numericQuantity) ||
            numericQuantity <= 0
        ) {
            setValidationError(
                "Enter a positive quantity with up to 9 integer digits and 3 decimal places."
            )
            return
        }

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

        if (expiryDate && expiryDate < today) {
            setValidationError(
                "Cannot receive already expired stock."
            )
            return
        }

        if (
            manufacturedDate &&
            expiryDate &&
            expiryDate < manufacturedDate
        ) {
            setValidationError(
                "Expiry date cannot be before manufactured date."
            )
            return
        }

        const request: BatchReceiveRequest = {
            inventoryId: selectedInventory.id,
            batchNumber: batchNumber.trim(),
            quantity: numericQuantity,
            manufacturedDate: manufacturedDate || null,
            expiryDate: expiryDate || null,
            referenceNumber:
                referenceNumber.trim() || null,
            reason: reason.trim() || null,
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
                {/* Inventory selection */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="receiveInventory"
                        className="text-sm font-medium"
                    >
                        Product Inventory *
                    </label>

                    <select
                        id="receiveInventory"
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

                {/* Batch number */}

                <div className="space-y-2">
                    <label
                        htmlFor="batchNumber"
                        className="text-sm font-medium"
                    >
                        Batch Number *
                    </label>

                    <input
                        id="batchNumber"
                        value={batchNumber}
                        maxLength={100}
                        required
                        disabled={isSaving}
                        placeholder="APPLE-BATCH-001"
                        onChange={(event) =>
                            setBatchNumber(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />
                </div>

                {/* Quantity */}

                <div className="space-y-2">
                    <label
                        htmlFor="receivedQuantity"
                        className="text-sm font-medium"
                    >
                        Received Quantity *
                        {selectedProduct
                            ? ` (${selectedProduct.unitOfMeasure})`
                            : ""}
                    </label>

                    <input
                        id="receivedQuantity"
                        type="number"
                        min="0.001"
                        max="999999999.999"
                        step="0.001"
                        required
                        disabled={isSaving}
                        value={quantity}
                        placeholder="150"
                        onChange={(event) =>
                            setQuantity(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />
                </div>

                {/* Manufactured date */}

                <div className="space-y-2">
                    <label
                        htmlFor="manufacturedDate"
                        className="text-sm font-medium"
                    >
                        Manufactured Date
                    </label>

                    <input
                        id="manufacturedDate"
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

                    <p className="text-xs text-muted-foreground">
                        Optional manufacturing or production date.
                    </p>
                </div>

                {/* Expiry date */}

                <div className="space-y-2">
                    <label
                        htmlFor="expiryDate"
                        className="text-sm font-medium"
                    >
                        Expiry Date
                        {selectedProduct?.perishable
                            ? " *"
                            : ""}
                    </label>

                    <input
                        id="expiryDate"
                        type="date"
                        min={today}
                        required={
                            selectedProduct?.perishable ?? false
                        }
                        disabled={isSaving}
                        value={expiryDate}
                        onChange={(event) =>
                            setExpiryDate(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />

                    <p className="text-xs text-muted-foreground">
                        {selectedProduct?.perishable
                            ? "Required for perishable products."
                            : "Optional for non-perishable products."}
                    </p>
                </div>

                {/* Reference number */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="referenceNumber"
                        className="text-sm font-medium"
                    >
                        Reference Number
                    </label>

                    <input
                        id="referenceNumber"
                        value={referenceNumber}
                        maxLength={100}
                        disabled={isSaving}
                        placeholder="DELIVERY-001"
                        onChange={(event) =>
                            setReferenceNumber(
                                event.target.value
                            )
                        }
                        className={inputClass}
                    />

                    <p className="text-xs text-muted-foreground">
                        Delivery note, invoice or external reference.
                    </p>
                </div>

                {/* Reason */}

                <div className="space-y-2 sm:col-span-2">
                    <label
                        htmlFor="receiveReason"
                        className="text-sm font-medium"
                    >
                        Notes / Reason
                    </label>

                    <textarea
                        id="receiveReason"
                        rows={3}
                        maxLength={500}
                        value={reason}
                        disabled={isSaving}
                        placeholder="Regular stock delivery"
                        onChange={(event) =>
                            setReason(event.target.value)
                        }
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />

                    <p className="text-xs text-muted-foreground">
                        {reason.length}/500 characters
                    </p>
                </div>
            </div>

            {/* Selected product information */}

            {selectedProduct && (
                <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                    <h3 className="text-sm font-semibold">
                        Selected Product
                    </h3>

                    <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <p className="text-muted-foreground">
                                SKU
                            </p>

                            <p className="font-medium">
                                {selectedProduct.sku}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted-foreground">
                                Category
                            </p>

                            <p className="font-medium">
                                {selectedProduct.categoryName}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted-foreground">
                                Unit
                            </p>

                            <p className="font-medium">
                                {selectedProduct.unitOfMeasure}
                            </p>
                        </div>

                        <div>
                            <p className="text-muted-foreground">
                                Perishable
                            </p>

                            <p className="font-medium">
                                {selectedProduct.perishable
                                    ? "Yes"
                                    : "No"}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Form actions */}

            <div className="flex justify-end gap-3 border-t pt-5">
                <Link
                    to="/batches"
                    className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                >
                    Cancel
                </Link>

                <Button
                    type="submit"
                    disabled={
                        isSaving ||
                        !selectedInventory
                    }
                >
                    {isSaving
                        ? "Receiving Stock..."
                        : "Receive Stock"}
                </Button>
            </div>
        </form>
    )
}
