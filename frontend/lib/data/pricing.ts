export interface PricingTier {
  name: string
  price: string
  priceSuffix?: string
  description: string
  features: string[]
  ctaLabel: string
  ctaVariant: 'primary' | 'secondary' | 'ghost'
  highlighted?: boolean
}

export const pricingTiers: PricingTier[] = [
  {
    name: 'Starter',
    price: '$49',
    priceSuffix: '/mo',
    description: 'Perfect for solo practitioners',
    features: ['Up to 50 patients', 'Basic reporting', 'Email support'],
    ctaLabel: 'Get Started',
    ctaVariant: 'secondary',
  },
  {
    name: 'Professional',
    price: '$149',
    priceSuffix: '/mo',
    description: 'For growing clinics',
    features: ['Up to 500 patients', 'Advanced analytics', 'Priority support', 'Team collaboration'],
    ctaLabel: 'Start Free Trial',
    ctaVariant: 'primary',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'For large institutions',
    features: ['Unlimited patients', 'Custom integrations', 'Dedicated support', 'SLA guarantee'],
    ctaLabel: 'Contact Sales',
    ctaVariant: 'ghost',
  },
]