
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { createProduct } from "../api/product-api"

export function useCreateProduct() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: createProduct,
        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: ["products"],
            })
        },
    })
}
