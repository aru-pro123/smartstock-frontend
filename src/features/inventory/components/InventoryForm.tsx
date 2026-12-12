
import { useState } from "react"
import type { FormEvent } from "react"

import { Link } from "react-router"

import { Button } from "@/components/ui/button"

import type { Product } from "@/features/products/types/product.types"
import type {
    Inventory,
    InventoryRequest,
} from "../types/inventory.types"

interface InventoryFormProps {
    storeId: number
    products: Product[]
    initialInventory?: Inventory
    onSubmit: (request: InventoryRequest) => Promise<void>
    isSaving: boolean
    error?: string | null
}

const inputClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"

export default function InventoryForm({
    storeId,
    products,
    initialInventory,
    onSubmit,
    isSaving,
    error,
}: InventoryFormProps) {
    const isEditing = Boolean(initialInventory)

    const [productId, setProductId] = useState(
        initialInventory
            ? String(initialInventory.productId)
            : ""
    )

    const [reorderLevel, setReorderLevel] = useState(
        initialInventory
            ? String(initialInventory.reorderLevel)
            : ""
    )

    const [reorderQuantity, setReorderQuantity] = useState(
        initialInventory
            ? String(initialInventory.reorderQuantity)
            : ""
    )

    const [validationError, setValidationError] =
        useState<string | null>(null)

    const selectedProduct = products.find(
        (product) => product.id === Number(productId)
    )

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setValidationError(null)

        if (!productId || !selectedProduct) {
            setValidationError("Please select a product.")
            return
        }

        if (!reorderLevel.trim() || !reorderQuantity.trim()) {
            setValidationError(
                "Both reorder fields are required."
            )
            return
        }

        const validQuantity = /^\d{1,9}(\.\d{1,3})?$/

        if (
            !validQuantity.test(reorderLevel) ||
            !validQuantity.test(reorderQuantity)
        ) {
            setValidationError(
                "Enter non-negative quantities with up to 9 integer digits and 3 decimal places."
            )
            return
        }

        const request: InventoryRequest = {
            storeId,
            productId: Number(productId),
            reorderLevel: Number(reorderLevel),
            reorderQuantity: Number(reorderQuantity),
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
                <div className="space-y-2">
                    <label
                        htmlFor="storeId"
                        className="text-sm font-medium"
                    >
                        Store
                    </label>

                    <input
                        id="storeId"
                        value={`Store ${storeId}`}
                        disabled
                        className={`${inputClass} bg-muted`}
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="productId"
                        className="text-sm font-medium"
                    >
                        Product *
                    </label>

                    <select
                        id="productId"
                        value={productId}
                        onChange={(event) =>
                            setProductId(event.target.value)
                        }
                        disabled={isEditing || isSaving}
                        required
                        className={inputClass}
                    >
                        <option value="">
                            Select a product
                        </option>

                        {products.map((product) => (
                            <option
                                key={product.id}
                                value={product.id}
                            >
                                {product.name} ({product.sku})
                            </option>
                        ))}
                    </select>

                    {!isEditing && products.length === 0 && (
                        <p className="text-xs text-muted-foreground">
                            No eligible products available.
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="reorderLevel"
                        className="text-sm font-medium"
                    >
                        Reorder Level *
                    </label>

                    <input
                        id="reorderLevel"
                        type="number"
                        min="0"
                        max="999999999.999"
                        step="0.001"
                        required
                        value={reorderLevel}
                        onChange={(event) =>
                            setReorderLevel(event.target.value)
                        }
                        disabled={isSaving}
                        placeholder="30"
                        className={inputClass}
                    />

                    <p className="text-xs text-muted-foreground">
                        Minimum available stock threshold.
                    </p>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="reorderQuantity"
                        className="text-sm font-medium"
                    >
                        Reorder Quantity *
                    </label>

                    <input
                        id="reorderQuantity"
                        type="number"
                        min="0"
                        max="999999999.999"
                        step="0.001"
                        required
                        value={reorderQuantity}
                        onChange={(event) =>
                            setReorderQuantity(event.target.value)
                        }
                        disabled={isSaving}
                        placeholder="100"
                        className={inputClass}
                    />

                    <p className="text-xs text-muted-foreground">
                        Quantity to replenish when stock is low.
                    </p>
                </div>
            </div>

            {selectedProduct && (
                <div className="space-y-2 rounded-lg border bg-muted/40 p-4">
                    <h3 className="text-sm font-semibold">
                        Selected Product
                    </h3>

                    <div className="grid gap-3 text-sm sm:grid-cols-3">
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
                                Unit of Measure
                            </p>
                            <p className="font-medium">
                                {selectedProduct.unitOfMeasure}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex justify-end gap-3 border-t pt-5">
                <Link
                    to="/inventory"
                    className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
                >
                    Cancel
                </Link>

                <Button
                    type="submit"
                    disabled={
                        isSaving ||
                        products.length === 0 ||
                        !selectedProduct
                    }
                >
                    {isSaving
                        ? "Saving..."
                        : isEditing
                            ? "Save Changes"
                            : "Register Inventory"}
                </Button>
            </div>
        </form>
    )
}
