
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { updateProduct } from "../api/product-api"

import type { ProductRequest } from "../types/product.types"

interface UpdateProductVariables {
    id: number
    request: ProductRequest
}

export function useUpdateProduct() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, request }: UpdateProductVariables) =>
            updateProduct(id, request),

        onSuccess: (updatedProduct) => {
            void queryClient.invalidateQueries({
                queryKey: ["products"],
            })

            queryClient.setQueryData(
                ["product", updatedProduct.id],
                updatedProduct
            )
        },
    })
}
