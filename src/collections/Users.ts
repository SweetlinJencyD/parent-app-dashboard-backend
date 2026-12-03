import { APIError, type CollectionConfig } from 'payload'

const isProd = process.env.NODE_ENV === 'production'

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

    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'create' && data) {
          const admin = await isAdmin(req.user, req.payload)

          data.isApproved = admin
        }

        return data
      },
    ],

    beforeLogin: [
      async ({ user, req }) => {
        const admin = await isAdmin(user, req.payload)

        if (admin) return user

        if (user.isApproved !== true) {
          throw new APIError(
            'Your account has not been approved by the administrator.',
            403,
          )
        }

        return user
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
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    cookies: {
      sameSite: isProd ? 'None' : 'Lax',
      secure: isProd,
    },
  },

  access: {
    read: async ({ req }) => {
      if (!req.user) return false

      if (await isAdmin(req.user, req.payload)) return true

      return {
        id: {
          equals: req.user.id,
        },
      }
    },

    create: async ({ req }) => {
      if (!req.user) return false

      return await isAdmin(req.user, req.payload)
    },

    update: async ({ req }) => {
      if (!req.user) return false

      return await isAdmin(req.user, req.payload)
    },

    delete: async ({ req }) => {
      if (!req.user) return false

      return await isAdmin(req.user, req.payload)
    },
  },

  fields: [
    {
      name: 'userID',
      type: 'text',
      required: true,
      unique: true,
      label: 'User ID',
      admin: {
        components: {
          Field: '/components/AutoUserIDField#AutoUserIDField',
        },
      },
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
    {
      name: 'isApproved',
      type: 'checkbox',
      label: 'Account Approved',
      defaultValue: false,
    },


  ],
}
