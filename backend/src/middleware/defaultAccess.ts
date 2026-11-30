import { prisma } from '../database'
import { AppError } from './errorHandler'

export interface DefaultIdentity {
  userId: string
  tenantId: string
  branchId?: string
  role: string
}

const CACHE_TTL_MS = 60_000
let cached: { identity: DefaultIdentity; expiresAt: number } | null = null

/**
 * Resolves the account that anonymous (link-only) visitors act as.
 *
 * The deployment is intentionally private-by-link: anyone who opens the app
 * receives the owner workspace without a sign-in screen. Tokens are no longer
 * required, so this identity supplies the tenant/branch context that the
 * rest of the API depends on.
 */
export async function resolveDefaultIdentity(): Promise<DefaultIdentity> {
  if (cached && cached.expiresAt > Date.now()) {
    return cached.identity
  }

  const email = process.env.DEFAULT_ACCESS_EMAIL || 'owner@aquapure.com'

  let user = await prisma.user.findFirst({
    where: { email, deleted_at: null, status: 'active' },
    include: {
      user_roles: {
        where: { is_active: true },
        include: { role: true },
      },
    },
  })

  if (!user) {
    user = await prisma.user.findFirst({
      where: {
        deleted_at: null,
        status: 'active',
        user_roles: {
          some: { is_active: true, role: { code: 'owner', is_active: true } },
        },
      },
      include: {
        user_roles: {
          where: { is_active: true },
          include: { role: true },
        },
      },
      orderBy: { created_at: 'asc' },
    })
  }

  if (!user) {
    throw new AppError(503, 'No access account is configured')
  }

  const ownerAssignment = user.user_roles.find((assignment: any) => assignment.role.code === 'owner')
  const role = (ownerAssignment ?? user.user_roles[0])?.role?.code || 'owner'

  const identity: DefaultIdentity = {
    userId: user.id,
    tenantId: user.tenant_id,
    branchId: user.branch_id ?? undefined,
    role,
  }

  cached = { identity, expiresAt: Date.now() + CACHE_TTL_MS }
  return identity
}

export function clearDefaultIdentityCache() {
  cached = null
}
