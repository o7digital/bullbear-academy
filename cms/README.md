# Bull Academy Studio

Site de validation : https://bullbear-academy-dev.vercel.app. Studio éditorial en espagnol : https://bull-academy-studio-dev.up.railway.app. Son interface reprend la structure de Nathalie Studio avec l'identité orange, crème et anthracite de l'académie. Directus 12.6.1, PostgreSQL 18 et le Studio Node sont hébergés dans le projet Railway `bull-academy-studio`, environnement **dev**. Les identifiants non sensibles sont dans `deployment.json`.

Les deux adresses `bullbear-academy-dev.vercel.app` et `bullbear-academy-preview.vercel.app` sont des domaines du projet Vercel rattachés à la branche **dev** (`gitBranch: "dev"`). Elles suivent automatiquement les publications demandées par le Studio. Ne pas conserver le lien de prévisualisation comme simple alias épinglé à un ancien déploiement. L'accès public est autorisé par une exception `alias-protection-override` sur ces deux adresses ; les URL uniques des déploiements et le Studio gardent leur protection. Le domaine WordPress officiel et ses DNS ne sont pas modifiés.

Le bouton **Publicar en dev** retourne HTTP 202 lorsque Vercel accepte la demande. Le nouveau contenu devient visible après la réussite de la compilation et l'affectation des domaines. La vérification du 4 décembre 2026 a utilisé une modification temporaire réelle dans l'éditeur visuel, l'enregistrement avec les sept traductions, le bouton de publication et le contrôle HTTP public des deux adresses. Le contenu espagnol et les traductions d'origine ont ensuite été restaurés exactement et republiés.

## Connexion et édition

Le formulaire public de Contacto et les dialogues « Hablemos de tu formación » utilisent Formspree (`https://formspree.io/f/xdeznbjv`), configuré à la demande d'Olivier. Leurs libellés, confirmations et erreurs sont traduits dans les huit langues et disponibles parmi les textes éditoriaux. Les messages sont envoyés à Formspree à la soumission explicite du visiteur ; cette intégration ne crée pas de fiche Directus. Le formulaire de demande dans Charly conserve son circuit existant. Les boutons WhatsApp du site sont supprimés.

Le Studio s’ouvre sur **Editor visual · WYSIWYG**. Choisir une page ou une fiche de cours, puis modifier directement le texte dans son design réel. Les vues ordinateur, tablette et mobile et le bouton de vue préalable permettent de contrôler le résultat. Les liens et formulaires du site sont inactifs dans le canevas. Les changements non enregistrés sont signalés avant de quitter.

- **Vert** : titres et textes éditables. **Guardar y traducir** enregistre les changements avec les sept traductions.
- **Bleu** : photos, couvertures et vidéos. Cliquer sur un média pour remplacer la photo ou ouvrir l’éditeur de vidéo. La bibliothèque reste accessible dans Fotos y galería et Videos.
- **Rouge** : **SEO · Superusuario**. Le compte autorisé par `SEO_SUPERUSER_EMAIL` doit fournir le mot de passe SEO distinct. Seul son hash scrypt est conservé dans `SEO_PASSWORD_HASH`. Le déverrouillage expire après 15 minutes et reste lié à la session ; les contrôles s’appliquent à chaque lecture et écriture du serveur.

Les titres SEO et méta descriptions des pages sont conservés dans `academy_seo`, avec leurs sept traductions. Le rôle éditorial ne dispose d’aucune permission sur cette collection ; le compte de build la lit. Exécuter `provision-seo.mjs` avec le jeton administrateur du CMS Bull Academy pour créer la collection et cette permission sans modifier le contenu existant. Les secrets ne doivent pas être ajoutés au dépôt. Le site de validation conserve `noindex,nofollow`.

Après l’enregistrement, **Publicar en dev** lance la mise à jour du site de validation. Le canevas affiche immédiatement les valeurs enregistrées, même avant la fin de cette publication. Le canevas est un document isolé et sans scripts du site, servi par le Studio ; les URL de page et de ressources sont limitées au site configuré.

Le compte initial utilise `ADMIN_EMAIL` du service Railway `directus`. Son mot de passe aléatoire est conservé uniquement dans `ADMIN_PASSWORD` de ce service. Récupérer les valeurs dans Railway, puis changer le mot de passe du profil Directus. Aucun identifiant d'un autre client n'est réutilisé. Un rôle `Bull Academy editor` permet de créer un compte client distinct, avec lecture/écriture des contenus et médias et lecture des commandes, sans accès à la configuration des services. L'adresse réelle du client doit être utilisée lors de sa création.

Les rubriques suivent le site : Inicio, Nosotros, Trading Club, Videos, Webinars, Guerra de Traders, Eventos, Cursos y tienda, Mentores, Contacto, Preguntas frecuentes, Privacidad et Textos generales e idiomas. Les textes du design, les descriptions officielles et les médias apparaissent dans leurs rubriques. Le logo est dans les réglages et l'image principale dans Inicio. Les cours et événements supplémentaires peuvent être créés dans leurs rubriques ; les nouvelles fiches sont des brouillons. L'archivage retire une fiche du prochain build.

Modifier les champs en espagnol puis choisir **Guardar y traducir**. Le serveur calcule les sept traductions (anglais, russe, chinois simplifié, allemand, italien, français et portugais brésilien) avant d'enregistrer le contenu et ses traductions ensemble dans une seule fiche Directus. Une erreur de traduction laisse le formulaire intact. Les traductions sont consultables avec le bouton `文`. Les noms, nombres, liens et formats sont protégés et contrôlés. Le serveur utilise l'API Responses avec une sortie JSON stricte et `store: false`, conformément à la [documentation officielle OpenAI](https://developers.openai.com/api/docs/guides/structured-outputs). Le fournisseur de traduction existant est configuré côté serveur ; aucune clé n'est envoyée au navigateur.

**Publicar en dev** vérifie les traductions des fiches publiées puis appelle un Deploy Hook Vercel fixé à `dev`. Le message confirme la demande de publication ; le site est actualisé après la réussite du build. Un échec de CMS, de traduction ou de téléchargement conserve le dernier déploiement réussi. L'édition technique directe dans Directus ne traduit pas automatiquement les textes : utiliser le Studio. Après l'ajout de nouveaux textes dans le code, relancer le bootstrap puis traduire les nouvelles fiches avant publication.

Photos JPG, PNG, WebP et AVIF jusqu’à 25 Mo ; les vidéos se publient en collant leur lien web. Les anciennes vidéos MP4/WebM uploadées restent compatibles (250 Mo maximum côté serveur). Les fichiers uploadés sont privés dans Directus puis copiés sur Vercel au build lorsqu'une fiche publiée les référence. Le build exige au moins un cours publié. Une vidéo volumineuse allonge le build et consomme du stockage/bande passante ; il n'y a pas de transcodage adaptatif.

## Stripe : préparation des paiements de test

La boutique affiche les prix MXN relevés dans les données structurées du site source. Le champ de référence ne décide pas du montant débité. Dans Railway, service **bull-academy-studio**, environnement **dev**, ajouter :

- `STRIPE_SECRET_KEY` : clé secrète de **test** du compte Bull & Bear Academy (`sk_test_…`).
- `STRIPE_WEBHOOK_SECRET` : secret du webhook Stripe (`whsec_…`).
- `STRIPE_CHECKOUT_ENABLED=true` après configuration des prix et du webhook.

Configurer un endpoint Stripe de test :

```text
https://bull-academy-studio-dev.up.railway.app/commerce/webhook
```

Événements : `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`. Créer les produits/prix ponctuels dans le compte Stripe de l'académie, puis renseigner le `price_…` et la monnaie `MXN` dans chaque cours du Studio. Le backend valide le prix actif, le mode test, la monnaie MXN, le caractère ponctuel et la correspondance exacte entre le prix Stripe et le prix affiché. Le navigateur fournit seulement l'identifiant du cours et la langue. Une redirection vers Stripe n'est pas une confirmation de commande ; seul le webhook signé enregistre l'état du paiement. Les événements répétés mettent à jour la même commande. Une notification tardive ne rétrograde pas une commande payée.

Le Studio affiche le statut des clés et les commandes de test. Les paiements restent désactivés tant que les clés manquent. Le code refuse les clés et événements de production dans cet environnement de validation. Le passage aux paiements réels nécessite une livraison distincte après validation, avec gestion des inscriptions, reçus et politique commerciale. Aucun compte élève ni accès automatique à une formation n'est créé par cette intégration.

## Configuration et sécurité

Le Studio utilise `DIRECTUS_URL`, `STUDIO_ORIGIN`, `STUDIO_SESSION_SECRET`, `STUDIO_CONTENT_TOKEN`, `STUDIO_PREVIEW_URL`, `OPENAI_API_KEY`, `TRANSLATION_MODEL` et `VERCEL_PREVIEW_DEPLOY_HOOK`, uniquement côté serveur. Les sessions sont chiffrées dans un cookie HttpOnly, Secure, SameSite Strict et renouvelées via Directus. Les écritures exigent l'origine du Studio. Les fichiers nécessitent une session. L'identité technique de commerce peut lire les contenus et écrire les commandes, sans accès d'administration.

Vercel reçoit seulement `DIRECTUS_URL`, `DIRECTUS_READ_TOKEN`, `PUBLIC_STUDIO_URL` et `PUBLIC_COMMERCE_URL`, pour **Preview / branche dev**. Le jeton de build dispose uniquement de la lecture des contenus et fichiers. Le palier Directus utilisé applique des permissions par collection ; le loader serveur filtre les fiches publiées. Aucun jeton n'est exposé dans les fichiers publics du site. Les variables Production n'ont pas été raccordées au CMS.

PostgreSQL et `/directus/uploads` ont chacun un volume persistant. Directus utilise `RAILWAY_RUN_UID=0` pour pouvoir écrire dans le volume, conformément à la configuration Railway des images utilisant un utilisateur non-root. Les sauvegardes natives Railway **quotidiennes et hebdomadaires** sont activées pour les deux volumes. Les bases et secrets de Nathalie Studio sont indépendants. Seule la configuration du fournisseur de traduction partagé a été reprise.

## Développement et vérification

```sh
npm --prefix cms/studio ci
npm --prefix cms/studio run check
npm --prefix cms/studio test
npm test
npm run build
```

Sans `DIRECTUS_URL`, le frontend utilise ses données locales ; `.env.example` décrit la connexion au CMS. `cms/sync.mjs` génère un instantané privé de build et copie les médias référencés sous `public/_cms/`. Ces sorties sont ignorées par Git. Ne pas exécuter le build local sans ses variables CMS avant un déploiement précompilé destiné à utiliser le contenu du Studio.

Le bootstrap est réexécutable : il ajoute les fiches et permissions manquantes, sans écraser les éditions. Les scripts `bootstrap.mjs`, `reconcile-source.mjs` et `translate-import.mjs` refusent une autre URL CMS que celle de Bull Academy dev. Ils doivent être exécutés avec les secrets du bon service, sans les afficher. L'import en lecture seule du site original se trouve dans `scripts/import-source.py` et exige Beautiful Soup 4.

Le dépôt ne possédait ni `main` ni `dev` à la réception de cette tâche. `dev` a été créée depuis `setup/astro-preview` au commit `e88bfa9`. Aucune fusion de `main` n'a pu être effectuée car la branche n'existe pas sur le remote.

## Questions fréquentes

La FAQ utilise quatorze fiches indépendantes dans **Preguntas frecuentes**. Le titre et la réponse sont directement éditables dans le canevas, puis enregistrés et traduits comme les autres contenus. L'archivage retire la question du prochain build ; le champ d'ordre détermine sa position dans son thème. `cms/import-faq.mjs` ajoute seulement les fiches manquantes depuis `src/data/faq.json`, sans écraser une édition existante. Le grand bloc source initial reste conservé pour la provenance et est exclu du rendu public pour éviter les répétitions. Les réponses sur les risques et les prix restent des textes éditoriaux du design.

## Vidéo de l’accueil

Le bandeau vidéo d’origine (`zT8i84q4kDk`, chaîne officielle Bull & Bear) est intégré entre la définition du trading et le Trading Club dans les huit langues. Le Studio le présente dans **Inicio → Vídeo principal · Trading Club**. La fiche conserve son identifiant stable lors du remplacement par une autre vidéo YouTube ou un upload MP4/WebM. La lecture commence sans son à l’approche du bandeau ; les contrôles restent disponibles et la préférence système de réduction des animations désactive le démarrage automatique. Archiver cette fiche retire le bandeau du prochain build.

## Studio visuel et bibliothèque médias

L’interface adopte un en-tête sombre, une typographie plus affirmée, des actions orange et une bibliothèque de contenus visuels. **Videos** rassemble les vidéos de toutes les rubriques avec filtres par page et statut. Coller une adresse complète dans « Tu próximo vídeo empieza aquí » ou choisir « Añadir vídeo por enlace », puis renseigner le titre, la description, la page de destination et le statut. Les anciens identifiants YouTube restent compatibles et sont affichés comme des liens compréhensibles dans l’éditeur.

Liens acceptés : YouTube (`www`, liens de partage, Shorts, Live), Vimeo (y compris le hash des liens non répertoriés), URL HTTPS de fichiers MP4/WebM et autres liens web. YouTube et Vimeo sont intégrés comme lecteurs sur les pages ; les fichiers MP4/WebM utilisent le lecteur natif ; les autres plateformes sont présentées comme liens vers leur page vidéo. Le serveur ne télécharge jamais les URL fournies par l’éditeur. La lecture reste soumise aux réglages de partage du fournisseur vidéo.

**Fotos y galería** affiche les photos du site, avec leur rubrique, leur statut et leurs dimensions. L’envoi accepte jusqu’à 20 fichiers par lot, en JPG/PNG/WebP/AVIF, de 25 Mo maximum chacun. La page de destination est choisie avant l’envoi. Chaque photo est enregistrée comme un brouillon indépendant avec ses sept traductions ; les échecs peuvent être relancés sans réenvoyer les fichiers déjà reçus. Ouvrir « Editar » pour renseigner le titre/texte alternatif, la description/crédit et l’ordre ; le nom du fichier, son poids et ses dimensions y sont visibles.

Les photos de galerie peuvent être sélectionnées puis marquées « Publicado » ou archivées en groupe. Les images liées à un cours ou à un mentor sont également visibles et éditables dans la bibliothèque, mais ne disposent pas de sélection d’archivage groupé pour éviter d’archiver le cours ou le mentor. « Publicar en dev » reste l’étape qui actualise le site après compilation. Une nouvelle fiche peut être enregistrée directement comme publiée si l’éditeur choisit explicitement ce statut ; le statut par défaut reste brouillon.

Les tests `media.test.mjs` couvrent la normalisation des URL, les anciens uploads, les formats de liens, les paramètres Vimeo et le refus des protocoles dangereux. La vérification Firefox couvre un enregistrement vidéo par lien www., l’envoi réel de deux photos, leurs informations de fichiers, le choix de destination, les brouillons et l’archivage groupé. Les données temporaires de test sont supprimées après vérification.

## Contenu de l’accueil

Les compléments du 3 décembre 2026 utilisent les textes traduits et éditables habituels du Studio. La structure de la maquette est conservée : quatre colonnes de formation, bandeau Rankia, définition du trading, vidéo, Trading Club, trois cartes B&B News, demande de séance, mentors et projet Tec. Les thèmes figurent dans la demande de séance et les biographies détaillées dans les cartes des mentors de l’accueil. Les imports de la page WordPress et de ses illustrations restent dans le CMS sans être répétés en bas de l’accueil ; les autres ajouts éditoriaux restent visibles.

## Présentation de la confidentialité

La fiche de page de la rubrique Privacidad conserve le document complet et ses sept traductions. `src/lib/privacy.mjs` recompose ses paragraphes et ses cinq rubriques pour la page publique ; les mots du document restent conservés. Le formulaire de cette fiche permet toujours de modifier le texte complet. Les nouveaux libellés de sommaire et d’introduction sont des textes traduits de la même rubrique. Le filigrane reprend le logo officiel complet. La page adopte une lecture sobre inspirée de La Casa Que Canta : titre sans sérif de 28 px (24 px sur mobile), gras, intertitres compacts et lien de retour à l’accueil. L’en-tête principal, le bandeau de prévisualisation et leurs menus ne sont pas rendus sur cette page. Le sommaire tient compte de l’absence de barre fixe. Le dégradé supérieur est indépendant du menu : voile de 150 px, noir à 50 % vers transparent, visible au-delà de 50 px de défilement, notamment pendant la remontée. Il disparaît en haut du document et n’intercepte aucun clic.

## B&B News, carte éditoriale et Buffer

Le Studio propose **B&B News**, **Mapa editorial** et **Redes · Buffer**. Les deux publications récupérées des affiches du site original ont des fiches `article`, une adresse stable, un résumé, un texte et sept traductions. Le mois d'archive est conservé sans inventer de jour de publication. Les nouvelles fiches restent en brouillon jusqu'au choix de leur état, puis **Publicar en dev** reconstruit l'accueil, l'archive et les pages de lecture dans les huit langues. Les couvertures sont facultatives. L'accueil conserve sa place entre Trading Club et la demande de séance et affiche les quatre dernières publications. L'archive conserve toutes les publications. Les articles publiés sont aussi disponibles dans l'éditeur visuel.

La carte mentale est un espace éditorial propre à Bull Academy, enregistré dans `academy_editorial`, collection privée à laquelle le compte de build n'a pas accès. Déplacer les idées, ajouter des branches, relier des idées, écrire des notes, lier un article existant ou convertir une idée en article en brouillon. **Preparar redes** ouvre un brouillon social à partir de l'idée ou de l'article. **Guardar tarjeta** conserve la carte ; sa révision empêche d'écraser une modification concurrente. La carte reprend le fonctionnement du module Neurodiversa sans reprendre ses données, ses comptes ni son interface patient. Ce n'est pas un import de fichiers `.xmind`.

Dans **Redes · Buffer**, le responsable identifié par `SEO_SUPERUSER_EMAIL` peut utiliser **Conectar Buffer**, saisir sa clé API dans le formulaire privé, puis choisir l'organisation et les canaux de **Bull Academy**. La clé est vérifiée en lecture avec l'API GraphQL officielle, chiffrée avec AES-256-GCM et la clé dérivée de `STUDIO_SESSION_SECRET`, puis conservée uniquement dans la collection privée. Les réponses API du Studio n'exposent ni clé ni ciphertext. Une rotation du secret de session impose de reconnecter Buffer. Le compte Buffer n'est pas connecté automatiquement et les identifiants d'autres clients ne sont pas utilisés.

Un brouillon social est d'abord enregistré dans le Studio. **Crear borrador en Buffer** exige ensuite une action et une confirmation explicites. Le serveur vérifie le canal autorisé et appelle `createPost` avec `saveToDraft: true` ; la programmation et la publication finale restent dans Buffer. Aucun article n'est automatiquement publié sur les réseaux. Un identifiant distant empêche un deuxième envoi. Une réponse incertaine ou une interruption laisse un état à contrôler dans Buffer et interdit la répétition automatique. Le compte de connexion peut être déconnecté depuis le même écran.

Référence de l'intégration : [authentification Buffer](https://developers.buffer.com/guides/authentication.html) et [création de brouillons](https://developers.buffer.com/examples/create-draft-post.html). Les tests du connecteur utilisent un fournisseur simulé et n'envoient aucune publication réelle. Le Studio conserve ses contrôles de session, d'origine et de responsable de compte. Les écritures privées sont sérialisées sur l'unique instance du Studio Railway ; conserver une seule réplique, ou ajouter un verrou transactionnel avant une mise à l'échelle.

## Blog, mailings et moteur O7 commun

Le blog est accessible directement dans le menu public **B&B News**, dans l'accueil et sous `/noticias/` (`/<lang>/news/` dans les autres langues). Les cartes associent une couverture éditoriale et du texte HTML lisible : aucun poster WordPress n'est affiché. Les mêmes couvertures ouvrent les articles et accompagnent les sélections de mailing. Recherche textuelle, filtre par sujet, filtre par mois, pages de lecture et histoires liées utilisent les mêmes fiches traduites du CMS. Le menu passe en mode mobile à 1200 px pour accueillir cette rubrique dans les huit langues.

La capture du Bureau `Screenshot 2026-12-04 at 12.15.37 AM` a été comparée au HTML source actualisé. Le carrousel comporte deux affiches uniques, un doublon et une URL `.jpgg` cassée. Les deux contenus uniques sont déjà récupérés ; aucun faux article supplémentaire ni nouvelle photographie de ces affiches n'a été ajouté.

Dans le Studio, la barre éditoriale relie **Blog · B&B News**, **Mailings y ediciones**, **Mapa mental O7** et **Redes · Buffer**. Olivier a demandé explicitement de conserver ce Studio et d'y reprendre ces modules, plutôt que de créer un tenant Bull dans PulseCRM.

La carte utilise maintenant les composants React communs à O7 et Suites Mine, conservés dans `cms/studio/mindmap/shared`. Cartes, connexions, traits libres, zoom, révisions et brouillons privés sont conservés dans le CMS Bull. Un brouillon préparé à nouveau n'écrase pas une version déjà retravaillée. Depuis la bibliothèque, **Abrir / crear artículo**, **Preparar mailing** et **Preparar redes** ouvrent le canal approprié. Les nouveaux articles restent en brouillon. Une idée déjà liée à un article retrouve ce contenu sans le dupliquer.

**Mailings y ediciones** conserve titre, mois, sujet de courrier, pré-en-tête, introduction et sélection d'articles publiés. Sauvegarder reste privé. L'aperçu email est isolé dans une iframe sans scripts ; le serveur échappe les textes et ne transmet ni identifiants de fournisseur ni données CRM. Les boutons de téléchargement fournissent le HTML d'email et son texte brut pour l'outil d'envoi. Le Studio n'a pas encore de compte d'envoi email raccordé et n'expédie pas de courrier.

**Publicar edición en el blog** copie explicitement la sélection publiée dans une fiche d'article stable et traduite, puis demande le build dev. Les éditions deviennent des instantanés lisibles même si les articles sources évoluent ; republier une édition conserve son URL. Un article source archivé ne peut pas être inclus dans une nouvelle publication sans être retiré de la sélection. Aucune campagne n'est envoyée aux contacts automatiquement, et aucun compte CRM O7, Suites Mine ou Neurodiversa n'est modifié.

Développement du moteur : `npm --prefix cms/studio/mindmap ci`, `npm --prefix cms/studio/mindmap run check`, puis `npm --prefix cms/studio run build:mindmap`. Le Dockerfile reconstruit ces assets dans une étape dédiée avec Node 22. La vérification Firefox utilise les vrais composants et un transport simulé pour tester dessin, rechargement, brouillon, édition, aperçu, export et publication, sans email ni publication sociale réels.


## Couvertures éditoriales de B&B News

Les deux articles récupérés disposent de couvertures par défaut dans `cms/studio/news-covers.mjs`. La formation reprend le visuel du taureau et de l’ours déjà approuvé sur le nouveau site. Le mentorat utilise une illustration photographique originale, générée avec imagegen et sans personne identifiable. Les images WebP de 1200 px font environ 100 Ko chacune. Le prompt et la provenance sont conservés dans `docs/news-visuals.md`.

Une image choisie dans le CMS remplace toujours la couverture par défaut. L’éditeur d’article et le WYSIWYG proposent à nouveau le remplacement de couverture. Les deux valeurs par défaut sont appliquées à la lecture, sans écraser les fiches du CMS. Le rendu des mailings n’utilise que des images du site public ; les UUID uploadés sont résolus vers le nom `_cms` produit par le build. Publier en dev rend ces médias disponibles avant de diffuser le mailing. L’iframe d’aperçu permet les images de cette seule origine, sans scripts.

## Trading Club · séances et calendrier

La page Trading Club regroupe les contenus des trois pages WordPress : le club, Swing Trading et Trading de futuros. Deux accès ouvrent une vidéothèque à trois onglets : 13 séances Swing, 10 références Futuros et 6 Tips trader, dédoublonnés. Un seul lecteur est monté après le choix d'une vidéo ; changer d'onglet retire le lecteur précédent. Sans JavaScript, les trois listes restent accessibles avec leurs liens YouTube.

Les 13 dates originales (janvier 2026 et novembre 2025) sont des fiches `event` de la rubrique Trading Club. Le calendrier filtre par mois et discipline. Dates, horaires et durée d'une heure proviennent du site source, sans fuseau ajouté ni présentation comme événements à venir. Les nouveaux médias de cette rubrique rejoignent la vidéothèque ; leur catégorie `Swing` ou `Futuros` choisit l'onglet, les autres vont dans Tips trader. Les fiches archivées disparaissent du prochain build.

`cms/import-trading-club.mjs` permet de reprendre l'import avec `DIRECTUS_URL`, `ADMIN_TOKEN`, `OPENAI_API_KEY` et `TRANSLATION_MODEL` du seul CMS Bull dev. Le script traduit avant publication et conserve les modifications existantes. Le manifeste `src/data/trading-club.json` conserve les identifiants source, leur groupe et le constat de disponibilité au relevé. Les dix anciennes références Futuros renvoyaient 403 via YouTube oEmbed le 4 décembre 2026 : elles restent des liens vers leur page YouTube, sans faux lecteur. Remplacer leur vidéo dans le Studio autorise le lecteur habituel. Le logo officiel Trading Club est optimisé en WebP et remplaçable depuis le Studio.

Sans connexion CMS, le manifeste fournit les mêmes séances et dates avec leurs sept traductions pour le serveur local. Dès que le CMS est configuré, ses publications et archivages font autorité. Les événements datés d’aujourd’hui ou à venir restent dans le rendu habituel des événements, en dehors du calendrier historique.

## Webinars dans la vidéothèque

`/videos/` affiche directement les huit webinars retrouvés sur la page source, avec filtres Forex, Criptomonedas et Fundamentos. La route `/aprende-lo-fundamental-del-trading/` (`/<lang>/webinars/`) utilise la même bibliothèque. Les fiches `media` de la rubrique Webinars restent la source du Studio : titres, descriptions, vidéos, couvertures, ordre et archivages sont conservés. Une nouvelle vidéo publiée dans cette rubrique rejoint les deux pages.

La lecture ouvre une boîte de dialogue accessible ; aucun lecteur YouTube n'est chargé avant le choix de la vidéo. Fermer la fenêtre ou appuyer sur Échap retire le lecteur et rend le focus à la carte. Sans JavaScript, les cartes ouvrent directement YouTube. Les deux anciennes références de la série « La guía al éxito… Forex » renvoyaient 403 via oEmbed lors du relevé : elles gardent leurs liens et une couverture typographique, sans faux aperçu vidéo.

`cms/import-webinars.mjs` enrichit les anciennes fiches génériques sans écraser les éditions existantes. Utiliser uniquement les variables du CMS Bull dev, comme pour l'import Trading Club. Le manifeste `src/data/webinars.json` conserve les identifiants, titres vérifiés et traductions pour le mode local sans CMS. Les six miniatures officielles sont optimisées en WebP, sans importer les affiches WordPress ni incorporer leurs textes dans les nouveaux blocs éditoriaux. Les modalités de formation et les six thèmes sont intégrés après la bibliothèque ; le bloc générique de la page source, ses répétitions et son shortcode WordPress ne sont pas rendus.

## Calendrier Eventos

La rubrique **Eventos** du Studio ouvre un calendrier mensuel et une vue Agenda. Choisir un jour, puis **Crear evento**, ou ouvrir **Editar evento** dans la fiche d'un jour. La fiche conserve titre, description, date de début, date finale facultative, heures, fuseau IANA, lieu/modalité, catégorie, lien, image et état. La sélection suit la date après un déplacement. Les événements sans date restent des brouillons dans la liste « Sin fecha ». Les dates impossibles, intervalles inversés et fuseaux invalides sont refusés sans perdre le formulaire.

**Guardar y traducir** enregistre dans Directus avec les sept traductions. Un changement d'horaire seul ne retraduit pas les textes. Les brouillons et les fiches archivées restent privés ; **Publicar en dev** reconstruit le site de validation. Les 13 séances Trading Club utilisent leurs fiches existantes dans ce calendrier central, sans duplication. Modifier leurs horaires met aussi à jour l'archive Trading Club.

Le site propose navigation entre les mois, sélection d'un mois/année, filtre par thème, raccourcis d'archives, détails du jour, événements sur plusieurs jours et vue Agenda. Clavier : flèches pour les jours, Home/End pour la semaine et PageUp/PageDown pour le mois. Sans JavaScript, l'archive complète reste lisible. Le calendrier n'annonce aucune date future non publiée. Les prochains événements créés dans le Studio sont affichés après publication.

`cms/import-events.mjs` ajoute deux archives datées vérifiables des affiches originales (iFX EXPO LATAM 2024 et Money Expo México 2023) et préserve toute édition existante. `src/data/events.json` et les séances Trading Club fournissent le mode local sans CMS. Le moteur et les styles de calendrier sont partagés entre le site et le Studio ; les nouveaux champs font partie du bootstrap Directus. La connaissance publiée de Charly 3.6 reçoit les mêmes dates lors du build.
