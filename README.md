# Tableau de bord du portfolio de Foune Diarra

Interface privée qui sert à gérer le contenu du portfolio. Elle utilise la même API et la même base de données que le site public.

**État du projet :** toutes les rubriques fonctionnent en local. La mise en ligne reste à préparer.

## Où modifier chaque partie du site

| Partie du site | Rubrique du tableau de bord |
| --- | --- |
| Nom, titre, slogan, présentations, localisation, photo, CV, repères « À propos » | Mon profil |
| E-mail, WhatsApp, LinkedIn, GitHub | Mon profil ou Paramètres |
| Compétences et catégories | Mes compétences |
| Projets et leurs images | Mes projets |
| Expériences | Mes expériences |
| Diplômes et formations | Mes formations |
| Menu, titres des sections, boutons, textes de contact, pied de page, titre et description pour Google | Paramètres |

Une modification apparaît sur le site au prochain chargement de la page.

## Les trois dossiers

| Dossier | Rôle | Adresse en local |
| --- | --- | --- |
| `foune-diarra` | Site public | <http://localhost:5173> |
| `admin-foune-diarra` | Tableau de bord (ce dossier) | <http://localhost:5174> |
| `backend-foune-diarra` | API et base MySQL | <http://localhost:3000/api> |

## Installation

1. Installer et démarrer le backend, puis créer le compte avec `npm run admin`. Tout est expliqué dans son README.
2. Dans ce dossier, installer les paquets :

   ```
   npm install
   ```

3. Si le fichier `.env` n'existe pas, copier `.env.example` sous le nom `.env`.
4. Démarrer le tableau de bord, puis ouvrir <http://localhost:5174> :

   ```
   npm run dev
   ```

| Réglage (`.env`) | Rôle |
| --- | --- |
| `VITE_API_URL` | Adresse de l'API |
| `VITE_SITE_URL` | Adresse du site public, pour le lien « Voir le site » et ses images |

Ces valeurs sont visibles dans le navigateur : ne jamais y mettre de mot de passe.

## Organisation du code

```
src/
├── assets/       couleurs et styles
├── components/   ui : éléments communs, puis un dossier par rubrique
├── composables/  formulaires, listes et confirmation avant de quitter une page
├── layouts/      menu et barre du haut
├── views/        une page par rubrique
├── router/       adresses des pages et protection
├── stores/       session, notifications, confirmations, messages non lus
├── services/     appels à l'API
└── utils/        dates, adresses, fichiers et icônes
```

## Connexion

- Toutes les pages demandent une connexion, sauf la page de connexion.
- La session dure 2 heures et reste dans l'onglet : le fermer déconnecte.
- La déconnexion ferme la session sur tous les appareils.

## Ajouter un logo ou une icône

Le site et le tableau de bord ont chacun leur liste, à garder identiques :

- logos des technologies : `src/utils/techIcons.js` ici, `src/components/ui/TechIcon.vue` dans le site ;
- icônes des repères : `src/utils/milestoneIcons.js` ici, `src/components/ui/MilestoneIcon.vue` dans le site.

## Photo de la page de connexion

Elle est dans `src/assets/images/connexion.webp`. Changer la photo dans « Mon profil » ne la remplace pas : il faut remplacer ce fichier.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Démarre le tableau de bord |
| `npm run build` | Prépare la version à mettre en ligne, dans `dist` |
| `npm run lint` | Vérifie le code |
