import { Router } from 'express'
import { authenticateToken, requirePermission } from '../../middleware/authJwt'
import { validateBody, validateRequest } from '../../middleware/validateRequest'
import { inventoryController } from './inventory.controller'
import { InventoryPermission } from './inventory.permissions'
import {
  createBranchInventorySchema,
  updateBranchInventorySchema,
  branchInventoryIdSchema,
  branchInventoryListQuerySchema,
  createProductionBatchSchema,
  productionBatchIdSchema,
  productionBatchListQuerySchema,
  createInventoryAdjustmentSchema,
  inventoryAdjustmentIdSchema,
  inventoryAdjustmentListQuerySchema,
  inventoryLedgerIdSchema,
  inventoryLedgerListQuerySchema,
  inventoryLoanIdSchema,
  sellInventoryLoanSchema,
  createInventoryLoanSchema,
} from './inventory.schema'

/**
 * Express router for the Inventory Management module.
 *
 * All routes are mounted at /api/v1/inventory (registered in src/app.ts).
 * Every route requires a valid JWT and the appropriate RBAC permission.
 */
export const inventoryRoutes = Router()

// Require a valid access token on every inventory route.
inventoryRoutes.use(authenticateToken)

inventoryRoutes.get('/loans', requirePermission(InventoryPermission.READ), inventoryController.listInventoryLoans)
inventoryRoutes.post('/loans', requirePermission(InventoryPermission.UPDATE), validateRequest(createInventoryLoanSchema), inventoryController.createInventoryLoan)
inventoryRoutes.post('/loans/:loanId/return', requirePermission(InventoryPermission.UPDATE), validateRequest(inventoryLoanIdSchema), inventoryController.returnInventoryLoan)
inventoryRoutes.post('/loans/:loanId/sell', requirePermission(InventoryPermission.UPDATE), validateRequest(sellInventoryLoanSchema), inventoryController.sellInventoryLoan)

// =========================================================================
// BRANCH INVENTORY — CRUD
// =========================================================================

inventoryRoutes.get(
  '/branch',
  requirePermission(InventoryPermission.READ),
  validateRequest(branchInventoryListQuerySchema),
  inventoryController.listBranchInventory,
)

inventoryRoutes.post(
  '/branch',
  requirePermission(InventoryPermission.CREATE),
  validateBody(createBranchInventorySchema),
  inventoryController.createBranchInventory,
)

inventoryRoutes.get(
  '/branch/:inventoryId',
  requirePermission(InventoryPermission.READ),
  validateRequest(branchInventoryIdSchema),
  inventoryController.getBranchInventory,
)

inventoryRoutes.put(
  '/branch/:inventoryId',
  requirePermission(InventoryPermission.UPDATE),
  validateRequest(updateBranchInventorySchema),
  inventoryController.updateBranchInventory,
)

inventoryRoutes.delete(
  '/branch/:inventoryId',
  requirePermission(InventoryPermission.DELETE),
  validateRequest(branchInventoryIdSchema),
  inventoryController.deleteBranchInventory,
)

// =========================================================================
// LOW STOCK ALERTS
// =========================================================================

inventoryRoutes.get(
  '/alerts/low-stock',
  requirePermission(InventoryPermission.ALERTS_READ),
  inventoryController.getLowStockAlerts,
)

// =========================================================================
// INVENTORY LEDGER
// =========================================================================

inventoryRoutes.get(
  '/ledger',
  requirePermission(InventoryPermission.LEDGER_READ),
  validateRequest(inventoryLedgerListQuerySchema),
  inventoryController.listLedgerEntries,
)

inventoryRoutes.get(
  '/ledger/:ledgerId',
  requirePermission(InventoryPermission.LEDGER_READ),
  validateRequest(inventoryLedgerIdSchema),
  inventoryController.getLedgerEntry,
)

// =========================================================================
// PRODUCTION BATCH
// =========================================================================

inventoryRoutes.get(
  '/production-batches',
  requirePermission(InventoryPermission.PRODUCTION_READ),
  validateRequest(productionBatchListQuerySchema),
  inventoryController.listProductionBatches,
)

inventoryRoutes.post(
  '/production-batches',
  requirePermission(InventoryPermission.PRODUCTION_CREATE),
  validateBody(createProductionBatchSchema),
  inventoryController.createProductionBatch,
)

inventoryRoutes.get(
  '/production-batches/:batchId',
  requirePermission(InventoryPermission.PRODUCTION_READ),
  validateRequest(productionBatchIdSchema),
  inventoryController.getProductionBatch,
)

inventoryRoutes.patch(
  '/production-batches/:batchId/complete',
  requirePermission(InventoryPermission.PRODUCTION_UPDATE),
  validateRequest(productionBatchIdSchema),
  inventoryController.completeProductionBatch,
)

// =========================================================================
// INVENTORY ADJUSTMENT
// =========================================================================

inventoryRoutes.get(
  '/adjustments',
  requirePermission(InventoryPermission.READ),
  validateRequest(inventoryAdjustmentListQuerySchema),
  inventoryController.listAdjustments,
)

inventoryRoutes.post(
  '/adjustments',
  requirePermission(InventoryPermission.ADJUST),
  validateBody(createInventoryAdjustmentSchema),
  inventoryController.createAdjustment,
)

export default inventoryRoutes
