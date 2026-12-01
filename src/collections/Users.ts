
import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',

  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data

        // Check existing users
        const existingUsers = await req.payload.find({
          collection: 'users',
          limit: 1,
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })

        // Generate User ID
        const allUsers = await req.payload.find({
          collection: 'users',
          limit: 10000,
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })

        let maxNumber = 0

        for (const user of allUsers.docs) {
          const match = String(user.userID || '').match(/^EMP(\d+)$/)

          if (match) {
            maxNumber = Math.max(maxNumber, Number(match[1]))
          }
        }

        data.userID = `EMP${String(maxNumber + 1).padStart(3, '0')}`

        // Assign Admin role to the first user
        if (existingUsers.docs.length === 0 && !data.userrole) {
          const adminRole = await req.payload.find({
            collection: 'roles',
            where: {
              roleID: {
                equals: 'admin',
              },
            },
            limit: 1,
            depth: 0,
            overrideAccess: true,
          })

          if (!adminRole.docs.length) {
            throw new Error('Admin role not found in Roles collection')
          }

          data.userrole = adminRole.docs[0].id
        }

        return data
      },
    ],
  },

  admin: {
    useAsTitle: 'username',
    defaultColumns: ['userID', 'username', 'userrole'],
  },

  auth: true,

  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },

  fields: [
    {
      name: 'userID',
      type: 'text',
      required: true,
      unique: true,
      label: 'User ID',
    },
    {
      name: 'username',
      type: 'text',
      required: true,
      label: 'User Name',
    },
    {
      name: 'userrole',
      type: 'relationship',
      relationTo: 'roles',
      required: true,
      label: 'User Role',
    },
  ],
}
