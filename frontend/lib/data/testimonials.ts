export interface Testimonial {
  name: string
  location: string
  text: string
  rating: number
}

// Static for now — swap this export for a fetch/CMS call once the backend exists.
// Components consuming this only care about the shape, not where it comes from.
export const testimonials: Testimonial[] = [
  {
    name: 'Dr. Aarav Sharma, B.A.M.S.',
    location: 'Delhi, India • 15+ years experience',
    text: 'VaidyaAI has transformed how I manage patient consultations. The real-time diagnostic support is invaluable, and the treatment planning is comprehensive and evidence-based.',
    rating: 5,
  },
  {
    name: 'Dr. Priya Nair, B.A.M.S.',
    location: 'Kerala, India • 8 years experience',
    text: 'The patient context panels and AI suggestions during consultations save me hours each week. I can now see more patients with higher quality care.',
    rating: 5,
  },
  {
    name: 'Dr. Vikram Singh, B.A.M.S.',
    location: 'Mumbai, India • 12 years experience',
    text: 'The structured approach to Prakriti assessment and treatment planning has improved my clinical outcomes. My patients report better satisfaction with care.',
    rating: 5,
  },
]