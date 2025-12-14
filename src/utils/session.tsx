import { useQuery, useMutation } from '@tanstack/react-query'
import { createServerFn, useServerFn } from '@tanstack/react-start'

import { useSession } from '@tanstack/react-start/server'
import { z } from 'zod'

type SessionUser = {
  token: string
  name: string
  email: string
  isAdmin?: boolean
  companies?: {
    id: string
    name: string
  }[]
  currentCompanyId?: string
  currentCompanyType?: string
  adminMode?: boolean
}

export function useAppSession() {
  return useSession<SessionUser>({
    password: 'ChangeThisBeforeShippingToProdOrYouWillBeFired',
  })
}

export const getSessionFn = createServerFn().handler(async () => {
  const session = await useAppSession()
  return session.data
})

export const updateSessionFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      currentCompanyId: z.string().optional(),
      currentCompanyType: z.enum(['operator', 'agent', '']).optional(),
      adminMode: z.boolean().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const session = await useAppSession()
    const updatedSession = {
      ...session.data,
    }
    if (data.currentCompanyId !== undefined) {
      updatedSession.currentCompanyId = data.currentCompanyId
    }
    if (data.currentCompanyType !== undefined) {
      updatedSession.currentCompanyType = data.currentCompanyType
    }
    if (data.adminMode !== undefined) {
      updatedSession.adminMode = data.adminMode
    }
    await session.update(updatedSession)
    return session.data
  })

export function useAuth() {
  const getSession = useServerFn(getSessionFn)
  const {
    data: session,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      return await getSession()
    },
  })

  const updateSession = useServerFn(updateSessionFn)

  const { mutate } = useMutation({
    mutationFn: (input: {
      currentCompanyId?: string
      currentCompanyType?: 'operator' | 'agent' | ''
      adminMode?: boolean
    }) => {
      return updateSession({
        data: {
          ...input,
        },
      })
    },
    onSuccess: async () => {
      await refetch()
    },
  })
  return { session, isLoading, refetch, updateSession: mutate }
}
