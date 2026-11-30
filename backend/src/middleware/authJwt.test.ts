import { describe, it, beforeEach, vi, expect } from 'vitest'
import { authenticateToken, requireRole } from './authJwt'
import { AppError } from './errorHandler'
import * as jwtUtils from '../utils/jwt'

vi.mock('./defaultAccess', () => ({
  resolveDefaultIdentity: vi.fn().mockResolvedValue({
    userId: 'owner-123',
    tenantId: 'tenant-123',
    branchId: 'branch-123',
    role: 'owner',
  }),
}))

describe('authenticateToken middleware', () => {
  let mockReq: any
  let mockRes: any
  let nextFn: any

  beforeEach(() => {
    mockReq = {
      headers: {},
    }
    mockRes = {
      status: () => mockRes,
      json: () => mockRes,
    }
    nextFn = vi.fn()
  })

  it('should grant link-only access without an Authorization header', async () => {
    await authenticateToken(mockReq, mockRes, nextFn)
    expect(nextFn).toHaveBeenCalledWith()
    expect(mockReq.userId).toBe('owner-123')
    expect(mockReq.tenantId).toBe('tenant-123')
    expect(mockReq.branchId).toBe('branch-123')
    expect(mockReq.userRole).toBe('owner')
  })

  it('should reject request with invalid Bearer token', async () => {
    mockReq.headers.authorization = 'Bearer invalid-token'
    await authenticateToken(mockReq, mockRes, nextFn)
    expect(nextFn).toHaveBeenCalledWith(expect.any(AppError))
    const error = nextFn.mock.calls[0][0]
    expect(error.statusCode).toBe(401)
  })

  it('should accept valid access token', async () => {
    const payload = {
      userId: 'user-123',
      tenantId: 'tenant-123',
      branchId: 'branch-123',
      role: 'CASHIER',
      email: 'cashier@test.com',
    }
    const token = jwtUtils.generateAccessToken(payload)
    mockReq.headers.authorization = `Bearer ${token}`
    await authenticateToken(mockReq, mockRes, nextFn)
    expect(nextFn).toHaveBeenCalled()
    expect(mockReq.userId).toBe('user-123')
    expect(mockReq.tenantId).toBe('tenant-123')
    expect(mockReq.userRole).toBe('CASHIER')
  })
})

describe('requireRole middleware', () => {
  let mockReq: any
  let mockRes: any
  let nextFn: any

  beforeEach(() => {
    mockReq = {
      userRole: 'CASHIER',
    }
    mockRes = {
      status: () => mockRes,
      json: () => mockRes,
    }
    nextFn = vi.fn()
  })

  it('should allow access for matching role', () => {
    const middleware = requireRole('CASHIER', 'OWNER')
    middleware(mockReq, mockRes, nextFn)
    expect(nextFn).toHaveBeenCalled()
  })

  it('should deny access for non-matching role', () => {
    const middleware = requireRole('OWNER', 'BRANCH_MANAGER')
    middleware(mockReq, mockRes, nextFn)
    expect(nextFn).toHaveBeenCalledWith(expect.any(AppError))
    const error = nextFn.mock.calls[0][0]
    expect(error.statusCode).toBe(403)
  })

  it('should deny access when no role is set', () => {
    mockReq.userRole = undefined
    const middleware = requireRole('CASHIER')
    middleware(mockReq, mockRes, nextFn)
    expect(nextFn).toHaveBeenCalledWith(expect.any(AppError))
    const error = nextFn.mock.calls[0][0]
    expect(error.statusCode).toBe(401)
  })
})