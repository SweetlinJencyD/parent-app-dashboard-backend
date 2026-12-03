
import type { CollectionConfig } from 'payload'

const isAdmin = async (user: any, payload: any): Promise<boolean> => {
  if (!user) return false

  const userRole = user.userrole
  const roleId =
    typeof userRole === 'object' && userRole !== null
      ? userRole.id
      : userRole

  if (!roleId) return false

  try {
    const role = await payload.findByID({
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

export const Permissions: CollectionConfig = {
  slug: 'permissions',

  access: {
    read: async ({ req }) => isAdmin(req.user, req.payload),
    create: async ({ req }) => isAdmin(req.user, req.payload),
    update: async ({ req }) => isAdmin(req.user, req.payload),
    delete: async ({ req }) => isAdmin(req.user, req.payload),
    unlock: async ({ req }) => isAdmin(req.user, req.payload),
  },

  admin: {
    useAsTitle: 'menuName',
    defaultColumns: ['menuKey', 'menuName'],
  },

  fields: [
    {
      name: 'menuKey',
      type: 'text',
      required: true,
      unique: true,
      label: 'Menu Key',
    },
    {
      name: 'menuName',
      type: 'text',
      required: true,
      label: 'Menu Name',
    },
    {
      name: 'activities',
      type: 'array',
      label: 'Menu Activities',
      fields: [
        {
          name: 'activityKey',
          type: 'text',
          required: true,
          label: 'Activity Key',
        },
        {
          name: 'activityName',
          type: 'text',
          required: true,
          label: 'Activity Name',
        },
      ],
    },
  ],
}
