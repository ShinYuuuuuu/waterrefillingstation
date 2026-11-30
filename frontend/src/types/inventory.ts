export interface InventoryItem {
  id: string
  tenantId: string
  branchId: string
  productId: string
  productName: string
  productSku: string
  quantityOnHand: number
  reservedQuantity: number
  availableQuantity: number
  reorderLevel: number
  reorderQuantity: number
  lastCountedAt: string | null
  createdAt: string
  updatedAt: string
  inCirculation: number
  soldQuantity: number
  currentBaseCount: number
  originalCount: number
}

export interface InventoryLoan {
  id: string
  product_id: string
  customer_id: string
  quantity: number
  status: 'OUTSTANDING' | 'RETURNED' | 'SOLD'
  lent_at: string
  resolved_at: string | null
  customer: { full_name: string }
  product: { name: string; sku: string }
}

export interface InventoryListResponse {
  data: InventoryItem[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface CreateInventoryRequest {
  productId: string
  quantityOnHand: number
  reservedQuantity?: number
}

export interface UpdateInventoryRequest {
  quantityOnHand?: number
  reservedQuantity?: number
  lastCountedAt?: string | null
}

export interface LowStockAlert {
  productId: string
  productName: string
  branchId: string
  branchName: string
  quantityOnHand: number
  reservedQuantity: number
  availableQuantity: number
  reorderLevel: number
  reorderQuantity: number
}

export interface LedgerEntry {
  id: string
  tenantId: string
  branchId: string
  productId: string
  productName?: string
  productSku?: string
  movementType: string
  quantityDelta: number
  referenceType: string | null
  referenceId: string | null
  notes: string | null
  createdAt: string
  createdBy: string | null
}

export interface LedgerListResponse {
  data: LedgerEntry[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface AdjustmentRequest {
  productId: string
  quantity: number
  reason: 'DAMAGE' | 'EXPIRED' | 'LOST' | 'MANUAL' | 'OPENING_BALANCE'
  notes?: string | null
}

export interface InventoryListQuery {
  page?: number
  limit?: number
  search?: string
  lowStock?: boolean
}

export interface LedgerListQuery {
  page?: number
  limit?: number
  productId?: string
  startDate?: string
  endDate?: string
}
