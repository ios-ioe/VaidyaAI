import Link from 'next/link'
import { Card } from '@/components/Card'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'
import { Heading, Body } from '@/components/Typography'
import { cn } from '@/lib/utils'
import type { PricingTier } from '@/lib/data/pricing.ts'

interface PricingCardProps {
  tier: PricingTier
}

export function PricingCard({ tier }: PricingCardProps) {
  return (
    <Card
      className={cn(
        'p-8 relative',
        tier.highlighted && 'border-2 border-maroon',
      )}
    >
      {tier.highlighted && (
        <Badge
          variant="default"
          className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-maroon text-white border-maroon"
        >
          Most Popular
        </Badge>
      )}

      <Heading level={3} className="mb-2 text-maroon">
        {tier.name}
      </Heading>
      <div className="text-3xl font-bold text-gold mb-4">
        {tier.price}
        {tier.priceSuffix && <span className="text-lg text-muted-foreground">{tier.priceSuffix}</span>}
      </div>
      <Body size="sm" className="text-muted-foreground mb-6">
        {tier.description}
      </Body>

      <ul className="space-y-3 mb-8">
        {tier.features.map((feature) => (
          <li key={feature} className="flex gap-2 text-sm">
            <span className="text-maroon" aria-hidden="true">✓</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <Link href="/auth/register" className="block">
        <Button variant={tier.ctaVariant} size="md" className="w-full">
          {tier.ctaLabel}
        </Button>
      </Link>
    </Card>
  )
}