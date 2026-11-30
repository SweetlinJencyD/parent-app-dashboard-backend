
import 'dotenv/config'
import config from '@payload-config'
import { getPayload } from 'payload'

const assignApplicationIDs = async () => {
  const payload = await getPayload({ config })

  const apps = await payload.find({
    collection: 'applications',
    limit: 10000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    sort: 'createdAt',
  })

  // Temporary IDs prevent unique-field conflicts
  for (const app of apps.docs) {
    await payload.update({
      collection: 'applications',
      id: app.id,
      data: {
        applicationId: `TEMP-${app.id}`,
      },
      overrideAccess: true,
    })
  }

  // Assign sequential application IDs
  for (let i = 0; i < apps.docs.length; i++) {
    const app = apps.docs[i]
    const applicationId = `APP${String(i + 1).padStart(3, '0')}`

    await payload.update({
      collection: 'applications',
      id: app.id,
      data: { applicationId },
      overrideAccess: true,
    })

    console.log(`${app.applicationName} → ${applicationId}`)
  }

  console.log('All Application IDs updated successfully!')
  process.exit(0)
}

assignApplicationIDs().catch((error) => {
  console.error(error)
  process.exit(1)
})
