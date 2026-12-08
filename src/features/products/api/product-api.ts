
import { apiClient } from "@/lib/api-client"

import type { Product } from "../types/product.types"
import type { ProductRequest } from "../types/product.types"

export async function getProducts(): Promise<Product[]> {
    const response = await apiClient.get<Product[]>("/products")

    return response.data
}

export async function createProduct(
    request: ProductRequest
): Promise<Product> {
    const response = await apiClient.post<Product>(
        "/products",
        request
    )

    return response.data
}


export async function updateProduct(
    id: number,
    request: ProductRequest
): Promise<Product> {
    const response = await apiClient.put<Product>(
        `/products/${id}`,
        request
    )

    return response.data
}


export async function getProductById(
    id: number
): Promise<Product> {
    const response = await apiClient.get<Product>(
        `/products/${id}`
    )

    return response.data
}

