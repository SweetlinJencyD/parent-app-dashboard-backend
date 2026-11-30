import type { CollectionConfig } from 'payload'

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
    read: () => true,
    create: () => true,
  },

  fields: [
    {
      name: 'roleID',
      type: 'text',
      required: true,
      unique: true,
      label: 'Role ID',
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