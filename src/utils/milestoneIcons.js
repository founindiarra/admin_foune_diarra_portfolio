import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  CodeXml,
  Database,
  Globe,
  GraduationCap,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-vue-next'

/** Icônes connues du site public (MilestoneIcon.vue) : garder les deux listes identiques. */
export const milestoneIcons = {
  graduation: { label: 'Diplôme', icon: GraduationCap },
  shield: { label: 'Sécurité', icon: ShieldCheck },
  code: { label: 'Code', icon: CodeXml },
  briefcase: { label: 'Travail', icon: BriefcaseBusiness },
  award: { label: 'Récompense', icon: Award },
  book: { label: 'Livre', icon: BookOpen },
  smartphone: { label: 'Téléphone', icon: Smartphone },
  database: { label: 'Base de données', icon: Database },
  globe: { label: 'Internet', icon: Globe },
  users: { label: 'Équipe', icon: Users },
}
