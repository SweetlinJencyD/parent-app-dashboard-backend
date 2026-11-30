
import 'dotenv/config'
import config from '@payload-config'
import { getPayload } from 'payload'

const assignRoleIDs = async () => {
  const payload = await getPayload({ config })

  const roles = await payload.find({
    collection: 'roles',
    limit: 10000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    sort: 'createdAt',
  })

  // Temporarily change existing IDs to avoid unique conflicts
  for (const role of roles.docs) {
    await payload.update({
      collection: 'roles',
      id: role.id,
      data: { roleID: `TEMP-${role.id}` },
      overrideAccess: true,
    })
  }

  // Assign sequential Role IDs
  for (let i = 0; i < roles.docs.length; i++) {
    const role = roles.docs[i]
    const roleID = `R${String(i + 1).padStart(3, '0')}`

    await payload.update({
      collection: 'roles',
      id: role.id,
      data: { roleID },
      overrideAccess: true,
    })

    console.log(`${role.roleName} → ${roleID}`)
  }

  console.log('All Role IDs updated successfully!')
  process.exit(0)
}

assignRoleIDs().catch((error) => {
  console.error(error)
  process.exit(1)
})
