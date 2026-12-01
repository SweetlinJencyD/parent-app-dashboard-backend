import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access/isAdmin'

export const UserPermissions: CollectionConfig = {
  slug: 'user-permissions',

  admin: {
    useAsTitle: 'id',
    defaultColumns: ['user', 'updatedAt'],
  },

  access: {
    read: async ({ req }) => {
      if (!req.user?.id) return false

      // Admin can view every user's permission document.
      if (await isAdmin(req)) return true

      // A normal authenticated user can only read their own document.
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
    },
    {
      name: 'menuPermissions',
      type: 'json',
      label: 'Menu & Activity Permissions',
      defaultValue: [],
      admin: {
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
      admin: {
        description:
          'Select which users this user is allowed to view in Log Activity.',
      },
    },
  ],
}
