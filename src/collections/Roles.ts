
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

export const Roles: CollectionConfig = {
  slug: 'roles',

  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data

        const existingRoles = await req.payload.find({
          collection: 'roles',
          limit: 10000,
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })

        let maxNumber = 0

        for (const role of existingRoles.docs) {
          const roleID = String(
            (role as { roleID?: string }).roleID ?? '',
          )

          const match = roleID.match(/^R(\d+)$/)

          if (match) {
            maxNumber = Math.max(maxNumber, Number(match[1]))
          }
        }

        const newRoleID = `R${String(maxNumber + 1).padStart(3, '0')}`

        return {
          ...data,
          roleID: newRoleID,
        }
      },
    ],
  },

  admin: {
    useAsTitle: 'roleName',
    defaultColumns: ['roleID', 'roleName'],
  },

  access: {
    read: async ({ req }) => {
      if (!req.user) return false

      if (await isAdmin(req.user, req.payload)) {
        return true
      }

      return {
        roleName: {
          not_equals: 'Admin',
        },
      }
    },

    create: async ({ req }) => {
      return await isAdmin(req.user, req.payload)
    },

    update: async ({ req }) => {
      return await isAdmin(req.user, req.payload)
    },

    delete: async ({ req }) => {
      return await isAdmin(req.user, req.payload)
    },
  },

  fields: [
    {
      name: 'roleID',
      type: 'text',
      required: true,
      unique: true,
      label: 'Role ID',
      admin: {
        components: {
          Field: '/components/AutoRoleIDField#AutoRoleIDField',
        },
      },
    },
    {
      name: 'roleName',
      type: 'text',
      required: true,
      unique: true,
      label: 'Role Name',
    },
  ],
}
