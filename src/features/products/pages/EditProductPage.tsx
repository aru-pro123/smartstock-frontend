
import { Link, useNavigate, useParams } from "react-router"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import ProductForm from "../components/ProductForm"
import { useProduct } from "../hooks/useProduct"
import { useUpdateProduct } from "../hooks/useUpdateProduct"

import type { ProductRequest } from "../types/product.types"

export default function EditProductPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()

    const productId = Number(id)

    const validId =
        id !== undefined &&
        /^\d+$/.test(id) &&
        Number.isSafeInteger(productId) &&
        productId > 0

    const {
        data: product,
        isPending,
        isError,
        error,
        refetch,
    } = useProduct(validId ? productId : 0)

    const updateProduct = useUpdateProduct()

    async function handleUpdate(
        request: ProductRequest
    ): Promise<void> {
        await updateProduct.mutateAsync({
            id: productId,
            request,
        })

        navigate("/products")
    }

    if (!validId) {
        return (
            <div className="p-6">
                <p className="text-destructive">
                    Invalid product ID.
                </p>
            </div>
        )
    }

    if (isPending) {
        return (
            <div className="p-6" role="status">
                Loading product details...
            </div>
        )
    }

    if (isError) {
        return (
            <div className="space-y-4 p-6">
                <h1 className="text-xl font-semibold">
                    Unable to load product
                </h1>

                <p className="text-sm text-destructive" role="alert">
                    {error instanceof Error
                        ? error.message
                        : "An unexpected error occurred."}
                </p>

                <Button onClick={() => void refetch()}>
                    Try Again
                </Button>
            </div>
        )
    }

    const errorMessage = updateProduct.isError
        ? updateProduct.error instanceof Error
            ? updateProduct.error.message
            : "Unable to update product."
        : null

    return (
        <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 md:p-8">
            <Link
                to="/products"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Products
            </Link>

            <div>
                <h1 className="text-3xl font-bold">
                    Edit Product
                </h1>

                <p className="mt-2 text-muted-foreground">
                    Update product #{product.id}: {product.name}
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Product Information</CardTitle>
                </CardHeader>

                <CardContent>
                    <ProductForm
                        key={product.id}
                        initialProduct={product}
                        onSubmit={handleUpdate}
                        isSaving={updateProduct.isPending}
                        error={errorMessage}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
