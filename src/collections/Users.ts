import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',

  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data

        const existingUsers = await req.payload.find({
          collection: 'users',
          limit: 10000,
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })

        let maxNumber = 0

        for (const user of existingUsers.docs) {
          const match = String(user.userID || '').match(/^EMP(\d+)$/)

          if (match) {
            maxNumber = Math.max(maxNumber, Number(match[1]))
          }
        }

        data.userID = `EMP${String(maxNumber + 1).padStart(3, '0')}`

        return data
      },
    ],
  },

  admin: {
    useAsTitle: 'username',
    defaultColumns: ['userID', 'username', 'userrole'],
  },

  auth: {
  tokenExpiration: 7200,
  useSessions: true,
},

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
