/**
 * Shared Payload access helper.
 *
 * Do not trust a role value supplied by the browser. Read the authenticated
 * user and their role again from Payload before granting administrative access.
 */
export const isAdmin = async (req: any): Promise<boolean> => {
  const authenticatedUserID = req.user?.id

  if (!authenticatedUserID) {
    return false
  }

  try {
    const user = await req.payload.findByID({
      collection: 'users',
      id: authenticatedUserID,
      depth: 1,
      overrideAccess: true,
    })

    const userRole = user?.userrole
    const roleID =
      typeof userRole === 'object' && userRole !== null
        ? userRole.id
        : userRole

    if (!roleID) {
      return false
    }

    const role = await req.payload.findByID({
      collection: 'roles',
      id: roleID,
      depth: 0,
      overrideAccess: true,
    })

    const normalizedRoleID = String(role?.roleID ?? '')
      .trim()
      .toLowerCase()

    const normalizedRoleName = String(role?.roleName ?? '')
      .trim()
      .toLowerCase()

    // The live database uses roleID="admin" and roleName="Admin".
    return normalizedRoleID === 'admin' || normalizedRoleName === 'admin'
  } catch (error) {
    req.payload.logger?.error?.(
      { err: error, userID: authenticatedUserID },
      'Unable to verify the current user admin role',
    )
    return false
  }
}
