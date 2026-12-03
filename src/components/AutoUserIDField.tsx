
'use client'

import React, { useEffect, useState } from 'react'
import { useField, FieldLabel } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

export const AutoUserIDField: TextFieldClientComponent = ({
  path,
  field,
}) => {
  const { value, setValue } = useField<string>({ path })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (value) return

    const generateUserID = async () => {
      try {
        setLoading(true)

        const response = await fetch(
          '/api/users?limit=10000&depth=0',
          {
            credentials: 'include',
          },
        )

        if (!response.ok) {
          throw new Error('Unable to fetch users')
        }

        const result = await response.json()

        let maxNumber = 0

        for (const user of result.docs || []) {
          const match = String(user.userID || '').match(/^EMP(\d+)$/)

          if (match) {
            maxNumber = Math.max(maxNumber, Number(match[1]))
          }
        }

        const nextUserID = `EMP${String(maxNumber + 1).padStart(3, '0')}`

        setValue(nextUserID)
      } catch (error) {
        console.error('User ID generation failed:', error)
      } finally {
        setLoading(false)
      }
    }

    generateUserID()
  }, [value, setValue])

  return (
    <div>
      <FieldLabel
        label={field.label || 'User ID'}
        path={path}
        required={field.required}
      />

      <input
        type="text"
        value={loading ? 'Generating...' : value || ''}
        readOnly
        style={{
          width: '100%',
          padding: '10px 12px',
          border: '1px solid var(--theme-elevation-300)',
          borderRadius: '4px',
          background: 'var(--theme-input-bg)',
          color: 'var(--theme-text)',
        }}
      />
    </div>
  )
}
