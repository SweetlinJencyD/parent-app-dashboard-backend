
import 'dotenv/config'
import config from '@payload-config'
import { getPayload } from 'payload'

const assignUserIDs = async () => {
  const payload = await getPayload({ config })

  const users = await payload.find({
    collection: 'users',
    limit: 10000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    sort: 'createdAt',
  })

  // Temporarily change IDs to avoid unique-field conflicts
  for (const user of users.docs) {
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { userID: `TEMP-${user.id}` },
      overrideAccess: true,
    })
  }

  // Assign sequential IDs to all users
  for (let i = 0; i < users.docs.length; i++) {
    const user = users.docs[i]
    const userID = `EMP${String(i + 1).padStart(3, '0')}`

    await payload.update({
      collection: 'users',
      id: user.id,
      data: { userID },
      overrideAccess: true,
    })

    console.log(`${user.username} → ${userID}`)
  }

  console.log('All user IDs updated successfully!')
  process.exit(0)
}

assignUserIDs().catch((error) => {
  console.error(error)
  process.exit(1)
})
