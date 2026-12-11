import { Card } from '@/components/Card'
import { Heading, Body } from '@/components/Typography'
import { cn } from '@/lib/utils'
import type { Feature } from '@/lib/data/features.ts'

interface FeatureCardProps {
  feature: Feature
}

export function FeatureCard({ feature }: FeatureCardProps) {
  const isLarge = feature.size === 'large'

  return (
    <Card
      className={cn(
        'p-8 flex flex-col justify-between',
        isLarge && 'md:col-span-2 md:row-span-2',
      )}
    >
      <div>
        <div className={isLarge ? 'text-5xl mb-6' : 'text-4xl mb-4'} aria-hidden="true">
          {feature.icon}
        </div>
        <Heading level={3} className={cn('text-maroon', isLarge ? 'mb-3' : 'mb-2')}>
          {feature.title}
        </Heading>
        <Body size="sm" className="text-muted-foreground">
          {feature.description}
        </Body>
      </div>
      {isLarge && (
        <div className="mt-6 text-2xl text-gold" aria-hidden="true">
          →
        </div>
      )}
    </Card>
  )
}