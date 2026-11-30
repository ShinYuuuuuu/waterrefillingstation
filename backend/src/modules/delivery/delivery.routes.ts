import { Router } from 'express'
import { authenticateToken, requirePermission } from '../../middleware/authJwt'
import { validateBody, validateRequest } from '../../middleware/validateRequest'
import { deliveryController } from './delivery.controller'
import { DeliveryPermission } from './delivery.permissions'
import {
  createDeliveryOrderSchema,
  updateDeliveryOrderSchema,
  deliveryOrderIdSchema,
  updateDeliveryOrderStatusSchema,
  deliveryOrderListQuerySchema,
} from './delivery.schema'

export const deliveryRoutes = Router()

deliveryRoutes.use(authenticateToken)

deliveryRoutes.get(
  '/',
  requirePermission(DeliveryPermission.READ),
  validateRequest(deliveryOrderListQuerySchema),
  deliveryController.list
)

deliveryRoutes.post(
  '/',
  requirePermission(DeliveryPermission.CREATE),
  validateBody(createDeliveryOrderSchema),
  deliveryController.create
)

deliveryRoutes.get(
  '/:deliveryOrderId',
  requirePermission(DeliveryPermission.READ),
  validateRequest(deliveryOrderIdSchema),
  deliveryController.getOne
)

deliveryRoutes.put(
  '/:deliveryOrderId',
  requirePermission(DeliveryPermission.UPDATE),
  validateRequest(updateDeliveryOrderSchema),
  deliveryController.update
)

deliveryRoutes.patch(
  '/:deliveryOrderId/status',
  requirePermission(DeliveryPermission.STATUS),
  validateRequest(updateDeliveryOrderStatusSchema),
  deliveryController.updateStatus
)

export default deliveryRoutes
