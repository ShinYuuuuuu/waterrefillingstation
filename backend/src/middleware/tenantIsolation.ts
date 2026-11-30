import { Request, Response, NextFunction } from 'express'
import { AppError } from './errorHandler'
import { resolveDefaultIdentity } from './defaultAccess'

export async function tenantIsolation(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1]
    if (token) {
      try {
        const { verifyToken } = await import('../utils/jwt')
        const decoded = verifyToken(token)
        req.tenantId = decoded.tenantId
        req.userId = decoded.userId
        req.userRole = decoded.role
        req.branchId = decoded.branchId ?? undefined
      } catch {
        // Token invalid or expired - the auth middleware will reject it.
      }
    }
    return next()
  }

  // Link-only access: attach the default account context when no token is
  // supplied so routes that rely on tenant context keep working.
  try {
    const identity = await resolveDefaultIdentity()
    req.userId = identity.userId
    req.tenantId = identity.tenantId
    req.userRole = identity.role
    req.branchId = identity.branchId
  } catch {
    // No access account available (e.g. database not seeded). Let downstream
    // middleware decide how to respond.
  }

  next()
}

export async function requireTenant(req: Request, _res: Response, next: NextFunction) {
  if (!req.tenantId) {
    return next(new AppError(401, 'Tenant context required'))
  }
  next()
}

export async function requireBranchAccess(req: Request, _res: Response, next: NextFunction) {
  const userRole = req.userRole

  if (userRole === 'SUPER_ADMIN' || userRole === 'OWNER') {
    return next()
  }

  if (!req.branchId) {
    return next(new AppError(403, 'Branch access required'))
  }

  next()
}

declare module 'express' {
  interface Request {
    tenantId?: string
    userId?: string
    userRole?: string
    branchId?: string
  }
}