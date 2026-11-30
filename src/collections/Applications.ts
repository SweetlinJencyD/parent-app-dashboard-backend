import type { CollectionConfig } from 'payload'

export const Applications: CollectionConfig = {
  slug: 'applications',

  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data

        const existingApps = await req.payload.find({
          collection: 'applications',
          limit: 10000,
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })

        let maxNumber = 0

        for (const app of existingApps.docs) {
          const appID = String(
            (app as { applicationId?: string }).applicationId ?? '',
          )

          const match = appID.match(/^APP(\d+)$/)

          if (match) {
            maxNumber = Math.max(maxNumber, Number(match[1]))
          }
        }

        return {
          ...data,
          applicationId: `APP${String(maxNumber + 1).padStart(3, '0')}`,
        }
      },
    ],
  },

  admin: {
    useAsTitle: 'applicationName',
    defaultColumns: [
      'applicationId',
      'applicationName',
      'applicationVersion',
      'applicationIcon',
      'applicationLink',
    ],
  },

  fields: [
    {
      name: 'applicationId',
      type: 'text',
      label: 'Application ID',
      required: true,
      unique: true,
    },
    {
      name: 'applicationName',
      type: 'text',
      label: 'Application Name',
      required: true,
    },
    {
      name: 'applicationVersion',
      type: 'text',
      label: 'Application Version',
      required: true,
    },

    {
      name: 'applicationIcon',
      type: 'select',
      label: 'Application Icon',
      required: false,
      options: [
        { label: 'Shopping Cart', value: 'ShoppingCart' },
        { label: 'Graduation Cap', value: 'GraduationCap' },
        { label: 'Book Open', value: 'BookOpen' },
        { label: 'Briefcase', value: 'Briefcase' },
        { label: 'Building', value: 'Building2' },
        { label: 'Users', value: 'Users' },
        { label: 'User Round', value: 'UserRound' },
        { label: 'Monitor', value: 'Monitor' },
        { label: 'Smartphone', value: 'Smartphone' },
        { label: 'Mail', value: 'Mail' },
        { label: 'Message', value: 'MessageCircle' },
        { label: 'Map Pin', value: 'MapPin' },
        { label: 'Globe', value: 'Globe' },
        { label: 'Bar Chart', value: 'Chart' },
        { label: 'Pie Chart', value: 'PieChart' },
        { label: 'Home', value: 'Home' },
        { label: 'Settings', value: 'Settings' },
        { label: 'Grid', value: 'LayoutGrid' },
      ],
    },

    {
      name: 'applicationLink',
      type: 'text',
      label: 'Application Link',
      required: true,
    },
    {
      name: 'applicationStatus',
      type: 'select',
      label: 'Application Status',
      required: true,
      defaultValue: 'Active',
      options: [
        {
          label: 'Active',
          value: 'Active',
        },
        {
          label: 'Deactive',
          value: 'Deactive',
        },
      ],
    },
    {
      name: 'applicationImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Application Image',
    },
  ],
}