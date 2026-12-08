
import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { useCategories } from "@/features/categories/hooks/useCategories"

import type {
    Product,
    ProductRequest,
} from "../types/product.types"

interface ProductFormProps {
    initialProduct?: Product
    onSubmit: (request: ProductRequest) => Promise<void>
    isSaving: boolean
    error?: string | null
}

export default function ProductForm({
    initialProduct,
    onSubmit,
    isSaving,
    error,
}: ProductFormProps) {
    const {
        data: categories = [],
        isPending: categoriesLoading,
        isError: categoriesError,
    } = useCategories()

    const [sku, setSku] = useState(initialProduct?.sku ?? "")
    const [barcode, setBarcode] = useState(
        initialProduct?.barcode ?? ""
    )
    const [name, setName] = useState(initialProduct?.name ?? "")
    const [brand, setBrand] = useState(initialProduct?.brand ?? "")
    const [categoryId, setCategoryId] = useState(
        initialProduct ? String(initialProduct.categoryId) : ""
    )
    const [unitOfMeasure, setUnitOfMeasure] = useState(
        initialProduct?.unitOfMeasure ?? "EACH"
    )
    const [sellingPrice, setSellingPrice] = useState(
        initialProduct ? String(initialProduct.sellingPrice) : ""
    )
    const [taxable, setTaxable] = useState(
        initialProduct?.taxable ?? false
    )
    const [perishable, setPerishable] = useState(
        initialProduct?.perishable ?? false
    )
    const [shelfLifeDays, setShelfLifeDays] = useState(
        initialProduct?.shelfLifeDays != null
            ? String(initialProduct.shelfLifeDays)
            : ""
    )

    const [validationError, setValidationError] = useState("")

    const activeCategories = categories.filter(
        (category) => category.active
    )

    // Keep the current category available when editing,
    // even if it has since been deactivated.
    const selectableCategories = categories.filter(
        (category) =>
            category.active ||
            (initialProduct !== undefined &&
                category.id === initialProduct.categoryId)
    )

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setValidationError("")

        if (
            !sku.trim() ||
            !name.trim() ||
            !categoryId ||
            !unitOfMeasure.trim() ||
            sellingPrice.trim() === ""
        ) {
            setValidationError("Please complete all required fields.")
            return
        }

        const price = Number(sellingPrice)

        const shelfLife = shelfLifeDays.trim()
            ? Number(shelfLifeDays)
            : null

        if (!Number.isFinite(price) || price < 0) {
            setValidationError("Selling price must be zero or greater.")
            return
        }

        if (
            shelfLife !== null &&
            (!Number.isInteger(shelfLife) || shelfLife <= 0)
        ) {
            setValidationError(
                "Shelf life must be a positive whole number."
            )
            return
        }

        const selectedCategory = selectableCategories.find(
            (category) => category.id === Number(categoryId)
        )

        if (!selectedCategory) {
            setValidationError("Please select a valid category.")
            return
        }

        try {
            await onSubmit({
                sku: sku.trim(),
                barcode: barcode.trim() || null,
                name: name.trim(),
                brand: brand.trim() || null,
                categoryId: Number(categoryId),
                unitOfMeasure,
                sellingPrice: price,
                taxable,
                perishable,
                shelfLifeDays: shelfLife,
            })
        } catch {
            // The parent page displays API errors through the error prop.
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <label htmlFor="product-name" className="text-sm font-medium">
                        Product Name *
                    </label>
                    <input
                        id="product-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-10 w-full rounded-md border px-3"
                        placeholder="Gala Apples"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="product-sku" className="text-sm font-medium">
                        SKU *
                    </label>
                    <input
                        id="product-sku"
                        required
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        className="h-10 w-full rounded-md border px-3"
                        placeholder="FRUIT-002"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="product-barcode" className="text-sm font-medium">
                        Barcode
                    </label>
                    <input
                        id="product-barcode"
                        value={barcode}
                        onChange={(e) => setBarcode(e.target.value)}
                        className="h-10 w-full rounded-md border px-3"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="product-brand" className="text-sm font-medium">
                        Brand
                    </label>
                    <input
                        id="product-brand"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="h-10 w-full rounded-md border px-3"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="product-category" className="text-sm font-medium">
                        Category *
                    </label>
                    <select
                        id="product-category"
                        required
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        disabled={categoriesLoading || categoriesError}
                        className="h-10 w-full rounded-md border bg-background px-3"
                    >
                        <option value="">Select a category</option>
                        {selectableCategories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                                {!category.active ? " (Inactive)" : ""}
                            </option>
                        ))}
                    </select>

                    {categoriesError && (
                        <p className="text-sm text-destructive" role="alert">
                            Unable to load categories.
                        </p>
                    )}

                    {!categoriesLoading &&
                        !categoriesError &&
                        activeCategories.length === 0 &&
                        !initialProduct && (
                            <p className="text-sm text-destructive">
                                No active categories available.
                            </p>
                        )}
                </div>

                <div className="space-y-2">
                    <label htmlFor="product-unit" className="text-sm font-medium">
                        Unit of Measure *
                    </label>
                    <select
                        id="product-unit"
                        required
                        value={unitOfMeasure}
                        onChange={(e) => setUnitOfMeasure(e.target.value)}
                        className="h-10 w-full rounded-md border bg-background px-3"
                    >
                        <option value="EACH">Each</option>
                        <option value="KG">Kilogram (KG)</option>
                        {initialProduct &&
                            !["EACH", "KG"].includes(initialProduct.unitOfMeasure) && (
                                <option value={initialProduct.unitOfMeasure}>
                                    {initialProduct.unitOfMeasure}
                                </option>
                            )}
                    </select>
                </div>

                <div className="space-y-2">
                    <label htmlFor="product-price" className="text-sm font-medium">
                        Selling Price (CAD) *
                    </label>
                    <input
                        id="product-price"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={sellingPrice}
                        onChange={(e) => setSellingPrice(e.target.value)}
                        className="h-10 w-full rounded-md border px-3"
                        placeholder="0.00"
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="product-shelf-life"
                        className="text-sm font-medium"
                    >
                        Shelf Life (Days)
                    </label>
                    <input
                        id="product-shelf-life"
                        type="number"
                        min="1"
                        step="1"
                        value={shelfLifeDays}
                        onChange={(e) => setShelfLifeDays(e.target.value)}
                        className="h-10 w-full rounded-md border px-3"
                        placeholder="Optional"
                    />
                </div>
            </div>

            <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={taxable}
                        onChange={(e) => setTaxable(e.target.checked)}
                    />
                    Taxable
                </label>

                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={perishable}
                        onChange={(e) => setPerishable(e.target.checked)}
                    />
                    Perishable
                </label>
            </div>

            {validationError && (
                <p className="text-sm text-destructive" role="alert">
                    {validationError}
                </p>
            )}

            {error && (
                <p className="text-sm text-destructive" role="alert">
                    {error}
                </p>
            )}

            <div className="flex justify-end gap-3">
                <Link
                    to="/products"
                    className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                    Cancel
                </Link>

                <Button
                    type="submit"
                    disabled={
                        isSaving ||
                        categoriesLoading ||
                        categoriesError ||
                        selectableCategories.length === 0
                    }
                >
                    {isSaving
                        ? "Saving..."
                        : initialProduct
                            ? "Save Changes"
                            : "Create Product"}
                </Button>
            </div>
        </form>
    )
}
