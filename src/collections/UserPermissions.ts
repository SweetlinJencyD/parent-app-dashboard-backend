
import type { CollectionConfig } from 'payload'

const isAdmin = async (req: any) => {
  if (!req.user) return false

  const userRole = req.user.userrole
  const roleId =
    typeof userRole === 'object' && userRole !== null
      ? userRole.id
      : userRole

  if (!roleId) return false

  try {
    const role = await req.payload.findByID({
      collection: 'roles',
      id: roleId,
      depth: 0,
      overrideAccess: true,
    })

    return role?.roleName?.trim().toLowerCase() === 'admin'
  } catch {
    return false
  }
}

// Hide all users who have the Admin role from user dropdowns
const nonAdminUserFilter = async ({ req }: any) => {
  try {
    const adminRoles = await req.payload.find({
      collection: 'roles',
      where: {
        roleName: {
          equals: 'Admin',
        },
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    const adminRole = adminRoles.docs[0]

    if (!adminRole) {
      return {
        id: {
          exists: false,
        },
      }
    }

    return {
      userrole: {
        not_equals: adminRole.id,
      },
    }
  } catch {
    return {
      id: {
        exists: false,
      },
    }
  }
}

export const UserPermissions: CollectionConfig = {
  slug: 'user-permissions',

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['user', 'updatedAt'],
  },

  access: {
    read: async ({ req }) => {
      if (!req.user) return false

      if (await isAdmin(req)) return true

      return {
        user: {
          equals: req.user.id,
        },
      }
    },

    create: async ({ req }) => isAdmin(req),
    update: async ({ req }) => isAdmin(req),
    delete: async ({ req }) => isAdmin(req),
  },

  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      label: 'Select User',
      filterOptions: {
        'userrole.roleName': {
          not_equals: 'Admin',
        },
      },
    },
    {
      name: 'menuPermissions',
      type: 'json',
      label: 'Module & CRUD Permissions',
      defaultValue: [],
      admin: {
        description:
          'Stores module access permissions including View, Create, Edit and Delete permissions for each module.',
        components: {
          Field: '/components/UserMenuPermissionsField#UserMenuPermissionsField',
        },
      },
    },
    {
      name: 'viewLogUsers',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      label: 'Users Whose Logs Can Be Viewed',
      filterOptions: {
        'userrole.roleName': {
          not_equals: 'Admin',
        },
      },
      admin: {
        description:
          'Select which users this user is allowed to view in Log Activity.',
      },
    },
  ],
}
