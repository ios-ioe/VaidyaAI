'use client'

import { useState } from 'react'
import { Card } from '@/components/Card'
import { Body } from '@/components/Typography'
import { cn } from '@/lib/utils'
import type { Testimonial } from '@/lib/data/testimonials.ts'

interface TestimonialCarouselProps {
  testimonials: Testimonial[]
}

export function TestimonialCarousel({ testimonials }: TestimonialCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  // Guard: render nothing rather than crash on testimonials[0] if the array is empty.
  if (testimonials.length === 0) return null

  const current = testimonials[currentIndex]

  const goToPrevious = () =>
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))

  const goToNext = () =>
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))

  return (
    <Card className="bg-parchment p-12">
      <div className="flex gap-1 mb-6 justify-center" aria-hidden="true">
        {[...Array(current.rating)].map((_, i) => (
          <span key={i} className="text-gold text-2xl">
            ★
          </span>
        ))}
      </div>

      {/* aria-live announces the new quote to screen readers when it changes */}
      <div aria-live="polite">
        <Body className="mb-8 italic text-center text-lg">&quot;{current.text}&quot;</Body>
        <div className="text-center">
          <div className="font-medium text-ink text-lg">{current.name}</div>
          <div className="text-sm text-muted-foreground">{current.location}</div>
        </div>
      </div>

      <div className="flex gap-4 justify-center mt-8">
        <button
          onClick={goToPrevious}
          aria-label="Previous testimonial"
          className="px-4 py-2 text-maroon border border-maroon rounded-lg hover:bg-maroon hover:text-white transition-colors"
        >
          ← Previous
        </button>

        <div className="flex gap-2 items-center">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              aria-label={`Go to testimonial ${i + 1} of ${testimonials.length}`}
              aria-current={i === currentIndex}
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                i === currentIndex ? 'bg-maroon w-6' : 'bg-border',
              )}
            />
          ))}
        </div>

        <button
          onClick={goToNext}
          aria-label="Next testimonial"
          className="px-4 py-2 text-maroon border border-maroon rounded-lg hover:bg-maroon hover:text-white transition-colors"
        >
          Next →
        </button>
      </div>
    </Card>
  )
}