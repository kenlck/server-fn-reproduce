import { useAuth } from '@/utils/session'

export function SampleComponent() {
  const session = useAuth()
  return <div>Sample</div>
}
