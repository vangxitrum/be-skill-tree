import { useState, useEffect, useCallback } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from './supabase'
import { loadAllProgressData, loadGlobalLevel, migrateLocalStorageToSupabase } from './progress-store'
import type { ProgressData } from './types'

export function useProgressData(user: User | null): [ProgressData, () => Promise<void>] {
  const [data, setData] = useState<ProgressData>({
    fcMap: {},
    laMap: {},
    globalLevel: null,
  })

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const uid = user?.id ?? null
    const [{ fcMap, laMap }, globalLevel] = await Promise.all([
      loadAllProgressData(supabase, uid),
      loadGlobalLevel(supabase, uid),
    ])
    setData({ fcMap, laMap, globalLevel })
  }, [user])

  useEffect(() => {
    if (!user) {
      refresh()
      return
    }
    migrateLocalStorageToSupabase(createClient(), user.id)
      .then(() => refresh())
      .catch(() => refresh())
  }, [user, refresh])

  return [data, refresh]
}
