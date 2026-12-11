import { Heading, Body } from '@/components/Typography'
import type { WorkflowItem } from '@/lib/data/features.ts'

interface WorkflowCardProps {
  item: WorkflowItem
}

export function WorkflowCard({ item }: WorkflowCardProps) {
  return (
    <div className="text-center">
      <div className="text-5xl mb-4" aria-hidden="true">
        {item.icon}
      </div>
      <Heading level={3} className="mb-3 text-maroon">
        {item.title}
      </Heading>
      <Body size="sm" className="text-muted-foreground">
        {item.description}
      </Body>
    </div>
  )
}