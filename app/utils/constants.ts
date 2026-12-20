export const SECTION_CATEGORIES = [
  'Général',
  'Maths & Sciences',
  'Langues',
  'Lettres & Philosophie',
  'Méthodes',
  'Orientation',
  'Autre'
]

export const STUDY_DOMAINS = [
  'Maths & Sciences',
  'Informatique',
  'Langues',
  'Lettres & Philosophie',
  'Histoire & Société',
  'Économie & Droit',
  'Méthodes & Organisation',
  'Orientation',
  'Autre'
]

export const STUDY_LEVELS = ['Débutant', 'Intermédiaire', 'Avancé', 'Tous niveaux']

export function categoryTone(category: string): string {
  const map: Record<string, string> = {
    'Général': 'bg-primary/10 text-primary',
    'Maths & Sciences': 'bg-info/10 text-info',
    'Langues': 'bg-secondary/25 text-base-content',
    'Lettres & Philosophie': 'bg-accent/20 text-base-content',
    'Méthodes': 'bg-success/10 text-success',
    'Orientation': 'bg-warning/20 text-base-content',
    'Autre': 'bg-base-200 text-base-content/70'
  }
  return map[category] ?? 'bg-base-200 text-base-content/70'
}

export function domainTone(domain: string): string {
  const map: Record<string, string> = {
    'Maths & Sciences': 'bg-info/10 text-info',
    'Informatique': 'bg-primary/10 text-primary',
    'Langues': 'bg-secondary/25 text-base-content',
    'Lettres & Philosophie': 'bg-accent/20 text-base-content',
    'Histoire & Société': 'bg-warning/20 text-base-content',
    'Économie & Droit': 'bg-success/10 text-success',
    'Méthodes & Organisation': 'bg-base-200 text-base-content/75',
    'Orientation': 'bg-accent/15 text-accent-content/80',
    'Autre': 'bg-base-200 text-base-content/70'
  }
  return map[domain] ?? 'bg-base-200 text-base-content/70'
}
