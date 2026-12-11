export interface Feature {
  icon: string
  title: string
  description: string
  size?: 'large' | 'normal'
}

export const features: Feature[] = [
  {
    icon: '🧬',
    title: 'Prakriti Assessment',
    description:
      'Advanced radial charts and dosha analysis to quickly determine patient constitution and imbalances. Get comprehensive reports with personalized insights.',
    size: 'large',
  },
  {
    icon: '💊',
    title: 'Treatment Plans',
    description: 'Personalized herbs, Panchakarma, and lifestyle recommendations backed by classical texts.',
  },
  {
    icon: '🎤',
    title: 'Live Consultation',
    description: 'AI-assisted transcription with real-time clinical reasoning and suggestions.',
  },
  {
    icon: '📋',
    title: 'Patient Profiles',
    description: 'Comprehensive medical history, progress tracking, and risk assessments.',
  },
  {
    icon: '📈',
    title: 'Reports',
    description: 'Professional printable reports with diagnostic summaries and treatment plans.',
  },
  {
    icon: '🔒',
    title: 'Secure & Compliant',
    description: 'Enterprise-grade security for sensitive patient data.',
  },
]

export interface WorkflowItem {
  icon: string
  title: string
  description: string
}

export const workflowItems: WorkflowItem[] = [
  {
    icon: '⚡',
    title: 'Easy Setup',
    description: 'Get started in minutes. No complex configuration or steep learning curve required.',
  },
  {
    icon: '🔗',
    title: 'Integrations',
    description: 'Works with your existing EMR and practice management systems.',
  },
  {
    icon: '📱',
    title: 'Mobile Ready',
    description: 'Access from any device, anywhere. Full-featured mobile app included.',
  },
]