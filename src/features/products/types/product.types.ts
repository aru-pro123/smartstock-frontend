
export interface Product {
    id: number
    sku: string
    barcode: string | null
    name: string
    brand: string | null
    categoryId: number
    categoryName: string
    unitOfMeasure: string
    sellingPrice: number
    taxable: boolean
    perishable: boolean
    shelfLifeDays: number | null
    active: boolean
    createdAt: string
    updatedAt: string
}


export interface ProductRequest {
    sku: string
    barcode: string | null
    name: string
    brand: string | null
    categoryId: number
    unitOfMeasure: string
    sellingPrice: number
    taxable: boolean
    perishable: boolean
    shelfLifeDays: number | null
}
