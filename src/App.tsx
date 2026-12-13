
import { BrowserRouter, Navigate, Route, Routes, } from "react-router"

import AppLayout from "@/components/layout/AppLayout"
import DashboardPage from "@/features/dashboard/pages/DashboardPage"
import ProductsPage from "@/features/products/pages/ProductsPage"
import AddProductPage from "./features/products/pages/AddProductPage"
import EditProductPage from "@/features/products/pages/EditProductPage"
import InventoryPage from "@/features/inventory/pages/InventoryPage"
import AddInventoryPage from "@/features/inventory/pages/AddInventoryPage"
import EditInventoryPage from "@/features/inventory/pages/EditInventoryPage"
import BatchesPage from "@/features/batches/pages/BatchesPage"
import ReceiveStockPage from "@/features/batches/pages/ReceiveStockPage"
import ExpiryManagementPage from "@/features/batches/pages/ExpiryManagementPage"
import CreateStockMovementPage from "@/features/stock-movements/pages/CreateStockMovementPage"
import WastePage from "@/features/waste/pages/WastePage"
import RecordWastePage from "@/features/waste/pages/RecordWastePage"
import StockMovementHistoryPage from "@/features/stock-movements/pages/StockMovementHistoryPage"
import BatchDetailsPage from "@/features/batches/pages/BatchDetailsPage"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/new" element={<AddProductPage />} />
          <Route path="products/:id/edit" element={<EditProductPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="inventory/new" element={<AddInventoryPage />} />
          <Route path="inventory/:id/edit" element={<EditInventoryPage />} />
          <Route path="batches" element={<BatchesPage />} />
          <Route path="batches/receive" element={<ReceiveStockPage />} />
          <Route path="batches/:id" element={<BatchDetailsPage />} />
          <Route path="batches/expiry" element={<ExpiryManagementPage />} />
          <Route path="stock-movements/new" element={<CreateStockMovementPage />} />
          <Route path="stock-movements" element={<StockMovementHistoryPage />} />
          <Route path="waste" element={<WastePage />} />
          <Route path="waste/new" element={<RecordWastePage />} />


        </Route>

        <Route
          path="*"
          element={
            <div className="p-8">
              Page not found
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
