
import { useNavigate } from "react-router"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import ProductForm from "../components/ProductForm"
import { useCreateProduct } from "../hooks/useCreateProduct"

import type { ProductRequest } from "../types/product.types"

export default function AddProductPage() {
    const navigate = useNavigate()
    const createProduct = useCreateProduct()

    async function handleCreate(
        request: ProductRequest
    ): Promise<void> {
        await createProduct.mutateAsync(request)
        navigate("/products")
    }

    const errorMessage = createProduct.isError
        ? createProduct.error instanceof Error
            ? createProduct.error.message
            : "Unable to create product."
        : null

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 md:p-8">
            <div>
                <h1 className="text-3xl font-bold">
                    Add Product
                </h1>

                <p className="mt-2 text-muted-foreground">
                    Create a new product in your catalog.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Product Information</CardTitle>
                </CardHeader>

                <CardContent>
                    <ProductForm
                        onSubmit={handleCreate}
                        isSaving={createProduct.isPending}
                        error={errorMessage}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
