# Moteur de carte mentale O7 pour Bull Studio

Les composants `shared/Editor.tsx`, `Workspace.tsx`, `AccessGate.tsx` et `mindmap.css` proviennent du moteur commun O7 / Suites Mine (`frontend/src/components/mindmap`). Le moteur conserve cartes, connexions, dessin libre, zoom et bibliothèque de brouillons. `Workspace` ajoute seulement les actions du Studio pour ouvrir/créer un article, préparer une édition de mailing ou un brouillon social.

Le transport reste authentifié par la session Bull Studio et fixé au CMS Bull. Aucune base, session, donnée client ni autorisation de facturation des CRM O7, Suites Mine ou Neurodiversa n'est utilisée ou modifiée. Le module demandé par Olivier est disponible aux utilisateurs authentifiés de ce Studio. L'interface d'accès commune reçoit ce statut local ; elle ne change pas les accès payants des autres espaces.

Node 22 : `npm ci`, `npm run check`, `npm run build`. Le build produit `../public/mindmap.js` et `mindmap.css`, ignorés par Git. Le Dockerfile les reconstruit dans une étape dédiée. React et ReactDOM sont inclus dans le bundle de navigateur et leurs notices sont conservées par esbuild (`legalComments: eof`). Ils ne sont jamais chargés dans le site public Astro.

Le composant se charge uniquement à l'ouverture du module de carte mentale. Les brouillons et mailings restent privés jusqu'à une publication web explicite. L'export HTML ne déclenche aucun envoi de courrier.
