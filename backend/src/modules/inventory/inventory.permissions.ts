/**
 * RBAC permission constants for the Inventory Management module.
 *
 * Naming convention: `<module>.<action>`  (see AI_PROJECT_RULES.md §2.4).
 */
export const InventoryPermission = {
  // Branch inventory CRUD
  READ: 'inventory.read',
  CREATE: 'inventory.create',
  UPDATE: 'inventory.update',
  DELETE: 'inventory.delete',

  // Production batch
  PRODUCTION_CREATE: 'inventory.production.create',
  PRODUCTION_READ: 'inventory.production.read',
  PRODUCTION_UPDATE: 'inventory.production.update',

  // Adjustment
  ADJUST: 'inventory.adjust',

  // Ledger & alerts (read-only)
  LEDGER_READ: 'inventory.ledger.read',
  ALERTS_READ: 'inventory.alerts.read',
} as const

export type InventoryPermissionCode = (typeof InventoryPermission)[keyof typeof InventoryPermission]
