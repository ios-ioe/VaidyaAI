import Link from 'next/link'
import { Button } from '@/components/Button'
import { Heading, Body } from '@/components/Typography'
import { TestimonialCarousel} from '@/components/Testimonialcarousel'
import { FeatureCard } from '@/components/Featurecard'
import { WorkflowCard } from '@/components/Workflowcard'
import { PricingCard } from '@/components/Pricingcard'
import { testimonials } from '@/lib/data/testimonials.ts'
import { features, workflowItems } from '@/lib/data/features.ts'
import { pricingTiers } from '@/lib/data/pricing.ts'

// No 'use client' here — this page server-renders by default.
// Only TestimonialCarousel (needs useState) is a client component.

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-parchment">
      {/* Navigation Header */}
      <header className="bg-white border-b border-border px-8 py-4 flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold text-maroon font-fraunces">VaidyaAI</div>
          <div className="text-xs text-gold font-jakarta">Clinical Platform</div>
        </div>
        <div className="flex gap-4">
          <Link href="/auth/login">
            <Button variant="ghost" size="md">
              Sign In
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button variant="primary" size="md">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-8 py-20 text-center">
        <Heading level={1} className="mb-6">
          Clinical Intelligence for Ayurvedic Practitioners
        </Heading>
        <Body size="lg" className="text-muted-foreground mb-8 max-w-2xl mx-auto">
          VaidyaAI combines ancient Ayurvedic wisdom with modern technology to deliver personalized patient care,
          intelligent diagnostics, and evidence-based treatment planning.
        </Body>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/register">
            <Button variant="primary" size="lg">
              Start Free Trialimport { testimonials } from '@/lib/data/testimonials.ts'

            </Button>
          </Link>
          <Link href="#features">
            <Button variant="secondary" size="lg">
              Learn More
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-8 py-20">
        <Heading level={2} className="text-center mb-16">
          Powerful Features for Modern Practitioners
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-max">
          {features.map((feature) => (
            <FeatureCard key={feature.title} feature={feature} />
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-white border-t border-b border-border py-20">
        <div className="max-w-4xl mx-auto px-8">
          <Heading level={2} className="text-center mb-16">
            Trusted by Ayurvedic Practitioners Worldwide
          </Heading>
          <TestimonialCarousel testimonials={testimonials} />
        </div>
      </section>

      {/* Integration Section */}
      <section className="max-w-6xl mx-auto px-8 py-20">
        <Heading level={2} className="text-center mb-16">
          Seamlessly Integrate with Your Workflow
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {workflowItems.map((item) => (
            <WorkflowCard key={item.title} item={item} />
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="bg-white border-t border-b border-border py-20">
        <div className="max-w-6xl mx-auto px-8">
          <Heading level={2} className="text-center mb-16">
            Simple, Transparent Pricing
          </Heading>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingTiers.map((tier) => (
              <PricingCard key={tier.name} tier={tier} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-8 py-20 text-center">
        <Heading level={2} className="mb-6">
          Ready to Elevate Your Practice?
        </Heading>
        <Body size="lg" className="text-muted-foreground mb-8">
          Join hundreds of Ayurvedic practitioners delivering better outcomes with VaidyaAI. Start your free
          14-day trial today.
        </Body>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/register">
            <Button variant="primary" size="lg">
              Start Free Trial
            </Button>
          </Link>
          <Link href="#features">
            <Button variant="secondary" size="lg">
              Learn More
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-border py-8 px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <div className="font-bold text-maroon font-fraunces">VaidyaAI</div>
            <div className="text-xs text-muted-foreground">Clinical Intelligence Platform</div>
          </div>
          <div className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} VaidyaAI. All rights reserved. | Privacy Policy | Terms of Service
          </div>
        </div>
      </footer>
    </div>
  )
}