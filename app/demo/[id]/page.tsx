'use client'

import { useParams } from 'next/navigation'
import { DemoStudio } from '@/components/demo-studio'

export default function SharedDemoPage() {
  const params = useParams<{ id: string }>()
  return <DemoStudio sharedId={params.id} />
}
