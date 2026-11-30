import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../utils/jwt'
import { logger } from '../utils/logger'
import { AppError } from './errorHandler'
import { prisma } from '../database'
import { resolveDefaultIdentity } from './defaultAccess'

export interface AuthenticatedRequest extends Request {
  userId?: string
  tenantId?: string
  userRole?: string
  branchId?: string
}

export async function authenticateToken(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  // Link-only access: requests without a token act as the default account so
  // the app can be opened directly, without a sign-in screen.
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    try {
      const identity = await resolveDefaultIdentity()
      req.userId = identity.userId
      req.tenantId = identity.tenantId
      req.branchId = identity.branchId
      req.userRole = identity.role
      return next()
    } catch (error) {
      return next(error)
    }
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = verifyAccessToken(token)
    req.userId = decoded.userId
    req.tenantId = decoded.tenantId
    req.branchId = decoded.branchId ?? undefined
    req.userRole = decoded.role
    next()
  } catch (error) {
    logger.warn('Token verification failed', { error: (error as Error).message })
    return next(new AppError(401, 'Invalid or expired access token'))
  }
}

export function requireRole(...allowedRoles: string[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.userRole) {
      return next(new AppError(401, 'Authentication required'))
    }

    if (!allowedRoles.includes(req.userRole)) {
      logger.warn('Role-based access denied', {
        userId: req.userId,
        role: req.userRole,
        requiredRoles: allowedRoles,
      })
      return next(new AppError(403, 'Insufficient permissions'))
    }

    next()
  }
}

export function requirePermission(permissionCode: string) {
  return async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.userId || !req.tenantId) {
      return next(new AppError(401, 'Authentication required'))
    }

    try {
      const userRoleAssignments = await prisma.userRoleAssignment.findMany({
        where: {
          user_id: req.userId,
          tenant_id: req.tenantId,
          is_active: true,
        },
        include: {
          role: {
            include: {
              role_permissions: {
                where: { permission: { code: permissionCode } },
              },
            },
          },
        },
      })

       const hasPermission = userRoleAssignments.some(
         (assignment: { role: { role_permissions: unknown[] } }) => assignment.role.role_permissions.length > 0,
       )

      if (!hasPermission) {
        logger.warn('Permission denied', {
          userId: req.userId,
          tenantId: req.tenantId,
          permissionCode,
        })
        return next(new AppError(403, 'Insufficient permissions'))
      }

      next()
    } catch (error) {
      next(error)
    }
  }
}