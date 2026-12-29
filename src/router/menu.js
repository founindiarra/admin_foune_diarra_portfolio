import {
  BriefcaseBusiness,
  CodeXml,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Mail,
  Settings,
  UserRound,
} from 'lucide-vue-next'

/** Rubriques du menu, dans l'ordre d'affichage. */
export const menu = [
  { name: 'home', path: '', label: 'Tableau de bord', icon: LayoutDashboard },
  { name: 'profile', path: 'profil', label: 'Mon profil', icon: UserRound },
  { name: 'skills', path: 'competences', label: 'Mes compétences', icon: CodeXml },
  { name: 'projects', path: 'projets', label: 'Mes projets', icon: FolderKanban },
  { name: 'experiences', path: 'experiences', label: 'Mes expériences', icon: BriefcaseBusiness },
  { name: 'education', path: 'formations', label: 'Mes formations', icon: GraduationCap },
  { name: 'messages', path: 'messages', label: 'Messages reçus', icon: Mail },
  { name: 'settings', path: 'parametres', label: 'Paramètres', icon: Settings },
]
