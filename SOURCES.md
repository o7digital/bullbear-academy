# Bull & Bear Academy — provenance et périmètre

Reprise du mockup demandée par Olivier : identité orange/noir/blanc, structure du site existant, ZIP Astro et instructions Codex/Vercel. Vérification du site source le 27 octobre 2026, heure de Mexico.

## Références
- Accueil et six mentors : https://www.bullandbear-academy.com/
- Navigation et identité : https://www.bullandbear-academy.com/proximos-eventos/
- Historique de la création en 2014 par Carlos Reyes : https://www.bullandbear-academy.com/nosotros/
- Calendriers historiques : https://www.bullandbear-academy.com/trading-club/
- Douze cours, durées, formateurs et liens : https://www.bullandbear-academy.com/tienda/
- Projet : https://www.bullandbear-academy.com/guerra-de-traders/
- Contact : https://www.bullandbear-academy.com/contacto/
- Canal : https://www.youtube.com/channel/UC9wnSm8oPpYTOJOyTgS3DWA

## Identité et visuels
Le logo blanc provient de https://www.bullandbear-academy.com/wp-content/uploads/2025/03/LOGO_ACADEMY_med-02_3.png. L'orange #E25814 correspond à la couleur calculée de l'en-tête officiel (rgb 226,88,20).

Les six portraits sont les photos publiques de l'équipe, sous /wp-content/uploads/2025/11/ : Foto_Jose-Luis.jpg, Foto_Joaquin.jpg, Foto_edgar.jpg, Foto_luis.jpg, Foto_Raul.jpg et Foto_Hector.jpg.

Le visuel du toro et de l'ours est l'image générée pour la première proposition. Il représente des sculptures conceptuelles, pas les locaux de l'académie. Un filtre CSS monochrome l'intègre à la palette officielle. Les polices Instrument Serif et DM Sans sont hébergées localement.

## Éditorial
Les rubriques d'origine sont conservées avec une rédaction condensée et révisée pour le mockup. Les intitulés du catalogue, noms de mentors et durées sont des données du site source. Les prix, inclusions commerciales et promesses de rentabilité ne sont pas repris. Les fiches renvoient à l'offre officielle pour ces informations.

La nomination 2024 et la participation avec le Tec sont des présentations de l'académie ; elles n'ont pas fait l'objet d'une vérification indépendante. Les nouvelles dates ne sont pas connues : les calendriers existants sont affichés en archives.

L'intégration fonctionnelle de la boutique, du CRM, des paiements et du calendrier n'est pas incluse dans ce mockup.

## Import complet pour dev — 9 novembre 2026

`cms/source-content.json` conserve les textes relevés directement sur les pages publiques, les descriptions courtes et longues des douze produits, les tarifs affichés et leur monnaie MXN issue des données structurées, les liens vidéo YouTube et les chemins des illustrations copiées sous `public/assets/official/`. Les anciennes données du catalogue restent disponibles comme solution locale. Les contenus sont traduits et conservés dans Directus ; les fiches originales restent liées depuis chaque cours. Les promesses commerciales du texte source ne constituent pas une vérification indépendante des résultats de la formation.

Pages importées : accueil, nosotros, trading-club, aprende-lo-fundamental-del-trading, guerra-de-traders, proximos-eventos, contacto, preguntas-frecuentes-faq et aviso-de-privacidad. La route officielle `/videos/` est indisponible lors de cet import ; la page de navigation existante est conservée, avec les vidéos retrouvées dans les rubriques source. L’API WordPress est également restreinte ; l’import utilise les pages publiques HTML. Aucun espace privé, compte élève, commande existante ou contenu non public de WordPress n’a été migré.

Les calendriers historiques sont conservés dans les archives. Les futurs événements ajoutés dans le Studio utilisent une date explicite et sont distingués des événements passés selon le fuseau America/Mexico_City. Le domaine officiel et ses DNS restent indépendants de la livraison dev.

Le bandeau vidéo visible au-dessus du Trading Club utilise la vidéo officielle https://www.youtube.com/watch?v=zT8i84q4kDk. Le réglage Elementor `background_video_link` a été confirmé dans une copie de la page source conservée dans le cache local du navigateur, la page d’origine présentant une boucle de redirection lors de la correction. La vidéo est maintenant lue dans la page, à son emplacement éditorial, et reste remplaçable dans le Studio.

## Accueil complété — 3 décembre 2026

Comparaison de l'accueil public avec les huit captures du Bureau fournies par Olivier. Le design éditorial de la nouvelle home et l'ordre de ses sections sont conservés. Les modalités de formation complètent les quatre colonnes existantes ; les six thèmes sont intégrés dans le bloc de demande de séance et les biographies condensées dans les cartes des six mentors. Le bandeau de nomination Rankia 2024 reste immédiatement après la formation. Le projet avec le Tecnológico de Monterrey est précisé dans sa section existante.

La home conserve uniquement son visuel principal, les six portraits et sa vidéo. Les illustrations et le texte intégral importés du WordPress restent conservés dans le CMS et sont exclus du rendu de l'accueil pour éviter les répétitions. Les trois cartes éditoriales B&B News du nouveau design sont conservées. Les nouveaux textes disposent des sept traductions et des champs éditables habituels du Studio. La publication et la vérification restent sur `dev`.

## Présentation de l’avis de confidentialité — 3 décembre 2026

La page reprend la direction visuelle demandée à partir de https://www.artimexbakery.com/en/privacy-notice/ et du composant local Artimex : fond gris clair, filigrane fixe et sommaire latéral. La présentation a ensuite été compactée selon la référence La Casa Que Canta demandée le 4 décembre 2026. Le filigrane utilise la signature complète du logo officiel Bull & Bear, symbole et nom, sans importer d’éléments de marque Artimex. L’en-tête principal est désormais retiré uniquement de la page de confidentialité.

Le document et ses traductions restent issus de la fiche Directus existante. Les retours de ligne sont recomposés pour la lecture et les cinq rubriques sont balisées, sans réécriture des dispositions du texte. Le contact `contacto@bullandbear-academy.com` remplace uniquement le masque `[email protected]` de l’import ; il a été décodé depuis le lien Cloudflare du paragraphe ARCO de la page officielle le 3 décembre 2026. Aucune clause ou date du document Artimex n’a été transposée.

Le filigrane complet est tracé en contours SVG depuis le canal alpha du fichier de l’en-tête `logo-official.png` (339 × 90), afin de rester net à grande taille et sur écran Retina. `logo-official-outline.svg` conserve la signature entière, y compris BULL&BEAR et ACADEMY. Si le logo de l’en-tête est remplacé dans le CMS, le filigrane utilise également ce nouveau fichier complet.

La correction du 4 décembre 2026 reprend la sobriété de [La Casa Que Canta](https://www.lacasaquecanta.com/privacy-policy) : titre principal petit et gras, intertitres compacts et accès discret à l’accueil. Le menu principal et le bandeau de prévisualisation sont retirés de la page. Le voile supérieur Artimex est conservé séparément : 150 px de dégradé du noir à 50 % vers transparent après 50 px de défilement, à la descente comme à la remontée, sans réintroduire le menu. Le filigrane complet et les textes juridiques sont conservés.

## B&B News · restitution éditoriale

L'accueil WordPress source expose deux affiches de B&B News, sans fiches d'articles associées : « La verdadera educación en trading » (`/wp-content/uploads/2026/01/l_verdadera_educacion_bull_and_bear_academy.jpg`) et l'annonce de mentoría (`/wp-content/uploads/2025/12/web_202122025.jpg`). Leur texte a été retranscrit et reformulé en deux articles lisibles, sans charger ces affiches sur l'accueil. Les mois proviennent des chemins des médias et sont présentés comme archives ; aucun jour de publication n'a été déduit. La mention de compte fondeado de 100 USD reste une référence historique dans l'article, sans l'ériger en offre actuelle. Les notes de source complètes restent dans le CMS privé.

La mise en page de la rubrique reprend les principes de l'agenda [Business Suites Kepler](https://www.businesssuiteskepler.com/#eventos) : titres lisibles, métadonnées, sélection de période et accès à un contenu réel. Elle conserve les polices et la palette de Bull Academy, avec une présentation principalement typographique. La carte éditoriale et le connecteur Buffer adaptent les modules du Studio Neurodiversa, avec stockage et comptes séparés.

## Nosotros · portrait et histoire du fondateur

La page [Nosotros du site original](https://www.bullandbear-academy.com/nosotros/) présente Carlos Reyes et le texte « HISTORIA ». Le portrait importé depuis `https://www.bullandbear-academy.com/wp-content/uploads/2025/02/carlos_reyes_Mesa-de-trabajo-1-1230x1536.png` est repris intégralement, avec son contour orange, sous forme de WebP optimisé (`public/assets/carlos-reyes.webp`). Le visage et la photo ne sont pas générés ni retouchés. Le média CMS existant reste la référence pour les remplacements ultérieurs.

La nouvelle présentation remonte le portrait et le texte officiel complet dans le premier bloc de Nosotros. Les deux paragraphes et leur titre proviennent de la fiche CMS existante, y compris ses sept traductions. L'année 2014 devient une information de légende. Le portrait et l'histoire sont exclus du bloc générique inférieur pour éviter leur répétition ; les autres contenus restent disponibles.

## Blog et table éditoriale · 4 décembre 2026

La dernière capture du Bureau a été rapprochée du carrousel source : `web_202122025.jpg` et `l_verdadera_educacion_bull_and_bear_academy.jpg` sont les deux contenus uniques ; la répétition du premier et l'URL `.jpgg` ne constituent pas d'autres histoires. Seuls leurs textes sont restitués dans le blog. Le traitement typographique, la recherche et les filtres prennent l'agenda Kepler comme référence, sans reprendre les photos WordPress.

Le modèle de publications de Suites Mine (`newsletter-publications.service.ts`, `newsletterPublications.ts`) sert de référence pour séparer brouillons privés et instantanés web. Le moteur de carte mentale commun (`frontend/src/components/mindmap`) est repris depuis le CRM Suites Mine avec son dessin libre et sa bibliothèque. Les actions de canal sont adaptées au Studio Bull, conformément au choix explicite d'Olivier. Le stockage, les sessions et les publications de Bull restent indépendants des autres espaces.


## Rétablissement des visuels · 4 décembre 2026

Les captures du Bureau `Screenshot 2026-12-04 at 10.39.43 AM` et `10.39.36 AM` ont montré que le retrait des affiches WordPress avait été interprété trop largement : la rubrique avait perdu toutes ses images. Les couvertures sont réintroduites dans les cartes, les articles et les mailings, avec des textes séparés et éditables.

Le visuel de formation reprend `hero.webp` du nouveau site, sans changer l’original. La couverture de mentorat est une image conceptuelle générée avec imagegen, et ne représente aucun membre réel de l’équipe. Aucun des posters WordPress n’est utilisé. Les assets optimisés et le prompt sont documentés dans `docs/news-visuals.md`.

## Trading Club · restitution complète du 4 décembre 2026

Contenus comparés aux pages publiques [Trading Club](https://www.bullandbear-academy.com/trading-club/), [Swing Trading](https://www.bullandbear-academy.com/trading-club-swing-trading/) et [Trading de futuros](https://www.bullandbear-academy.com/trading-club-trading-de-futuros/). La présentation reprend les deux disciplines, les descriptions, les horaires historiques, six Tips trader et les bibliothèques liées. Les répétitions des mêmes identifiants YouTube sur Swing ont été supprimées : 13 vidéos uniques, plus 10 références Futuros et 6 Tips. Les titres génériques numérotés ne leur attribuent aucune date ni sujet non attesté. Les métadonnées publiques des vidéos disponibles ont été vérifiées avec YouTube oEmbed ; les dix références Futuros renvoyaient 403 et sont proposées comme liens d'archive.

Les neuf dates Swing de janvier 2026 (1, 6, 8, 13, 15, 20, 22, 27, 29 à 13:00) et les quatre dates de novembre 2025 (Futuros les 3 et 10 à 08:30 ; Swing les 6 et 13 à 13:00), durée d'une heure, viennent du calendrier HTML original. Aucun fuseau ni nouvelle programmation n'a été déduit. La mention « La manera de ser rentable » reste conservée dans la fiche source privée ; la présentation publique reprend l'objectif pédagogique sans ajouter de promesse de rendement.

L'identité du club provient de `/wp-content/uploads/2025/10/Logo_TC_BuulBear1blanco-1024x1024.png`, optimisée en `public/assets/trading-club/identity.webp` à 640 px. Les affiches de programme WordPress ne sont pas utilisées comme blocs de texte : les titres, descriptions et horaires sont du HTML traduit et éditable. Le manifeste et le script d'import conservent les contenus et identifiants stables dans le CMS Bull, indépendamment du domaine officiel.

## Webinars · 4 décembre 2026

La page [Aprende lo fundamental del trading](https://www.bullandbear-academy.com/aprende-lo-fundamental-del-trading/) expose huit identifiants YouTube, dont six dans les réglages JSON Elementor et deux dans des iframes. Tous sont repris directement dans `/videos/` et dans la page Webinars. Les titres sont réassociés aux vidéos : les légendes Crypto du WordPress étaient décalées. Les métadonnées oEmbed de la chaîne officielle confirment `x2o7wmir3Y4` pour le jour 1, `9CYkfWrPc-I` pour le jour 2 et `bDzL1XuQb5A` pour le jour 3.

Les vidéos Forex initiale, Elliott Wave et Trading sin filtros sont également confirmées par oEmbed. `q1qjj6BkG_4` et `ZPi7Me846OE`, références originales de « La guía al éxito… Forex » et de son jour 2, renvoient 403 lors du relevé et restent des liens vers YouTube. Aucun faux intervenant, durée ou date de diffusion n'est ajouté. Les six miniatures viennent des vidéos officielles, avec titres HTML séparés et lecture à la demande. Les cinq modalités et six domaines de formation de la page source sont réorganisés dans la présentation du nouveau site, sans reprendre les promesses de rendement ni le shortcode de formulaire cassé.

## Charly 3.6 et grille des webinars · 4 décembre 2026

Les captures du Bureau `11.36.03 AM`, `11.42.00 AM` et `11.49.18 AM` ont été examinées. Les deux captures avec accord coché affichent une erreur réelle. L'ancien service retourne 403 à l'identification depuis localhost, alors que le domaine de prévisualisation est reconnu. Le chat est raccordé à une instance Bull isolée du cœur Olivia 3.6 vérifié, avec une identité signée pour les adresses Bull autorisées et localhost. Le service utilise les contenus publics du nouveau site, garde les conversations dans sa propre base et conserve le relais Bull vers l'inbox et le formulaire de contact existants.

La grille des webinars passe à deux colonnes dès 360 px pour éviter la longue succession de grandes cartes sur mobile. Les grands écrans restent sur trois colonnes, avec deux colonnes sur tablette et une seule sur les écrans de moins de 360 px.

## Calendrier Eventos · 4 décembre 2026

Les affiches de [Próximos eventos](https://www.bullandbear-academy.com/proximos-eventos/) donnent explicitement les dates suivantes : iFX EXPO LATAM, Mexico City, 9–11 avril 2024 (`a426a3ce62c9adb4.jpeg`) ; Money Expo México, Centro Citibanamex, 24–25 mai 2023, 10:00–18:00 (`1a8263e9845d6797.jpg`). Le fuseau du second est celui du lieu, America/Mexico_City. L'autre affiche iFX indique 9 et 10 avril sans année : elle n'est pas transformée en nouvelle date. Le logo Rankia ne constitue pas un événement daté. Ces médias et les textes source restent conservés dans le CMS ; ils ne sont plus empilés sous la page.

Le calendrier reprend également les 13 fiches historiques de Trading Club déjà vérifiées, sans en créer de doublons. Les dates 2023–2026 sont présentées comme archives. Aucune séance future n'est inventée pour remplir le calendrier. Les modalités de formation de la page originale restent intégrées dans la présentation du nouveau site.

## Catalogue des cours · 4 décembre 2026

Les douze montants affichés sur [la boutique originale](https://www.bullandbear-academy.com/tienda/) ont été rapprochés des champs `source_price` et `currency` déjà publiés dans le Studio. Le catalogue affiche ces valeurs MXN, la durée et le mentor sans recopier les montants dans le composant. Le mode sans CMS récupère les mêmes informations depuis l'import source local. Les liens des douze fiches et les filtres par domaine sont conservés.

Les nouvelles couvertures sont des compositions SVG décoratives, avec une couleur par domaine. Elles ne représentent ni cotations ni performances réelles. Les titres restent du texte accessible et traduit ; les images originales et leur édition restent disponibles dans les fiches des cours. Les montants ne déclenchent aucun paiement et le catalogue ne change pas la configuration commerciale existante.

## Contacto et retrait de WhatsApp · 4 décembre 2026

L'endpoint `https://formspree.io/f/xdeznbjv` est fourni directement par Olivier. Le formulaire en page et les dialogues partagent le même composant : validation native, envoi AJAX avec réponse JSON, conservation des saisies en cas d'erreur, protection contre les doubles clics et champ anti-spam `_gotcha`. L'envoi HTML natif reste disponible sans JavaScript et pour terminer une vérification demandée par Formspree. Les paramètres `subject`, `email` et `_language` suivent la documentation officielle Formspree. La vérification navigateur intercepte les envois de test pour contrôler les réponses positives, refus, erreurs réseau et reprise sans adresser de message de test à l'académie.

Le bandeau vert WhatsApp et le bloc générique de la page d'origine restent conservés dans le CMS mais sont exclus du rendu Contacto. Les coordonnées sont présentées en texte HTML ; le formulaire propose les douze cours du catalogue. Les liens WhatsApp du pied de page, des anciens dialogues et du secours du chat sont retirés à la demande d'Olivier. Le secours de Charly ouvre le formulaire Contacto ; les consignes de l'assistant orientent aussi vers ce formulaire.

## FAQ · 4 décembre 2026

Les quatorze questions de la fiche officielle déjà importée sont reprises intégralement, avec leurs sept traductions existantes, dans des fiches indépendantes du Studio. Le fichier `src/data/faq.json` conserve leur provenance et le texte d'origine. Les espaces et retours isolés avant la ponctuation sont nettoyés ; les conditions, délais et pourcentages de remboursement sont conservés sans réinterprétation. Seule la réponse concernant l'achat est adaptée au fonctionnement réel du nouveau site : catalogue, fiche de cours et demande par formulaire, puis confirmation par l'académie.

La présentation répartit les réponses dans quatre thèmes avec navigation, recherche dans les questions et réponses, liens directs vers une question et accordéons natifs utilisables sans JavaScript. Les deux réponses existantes sur les risques et les prix complètent les quatorze questions officielles. L'ancien bloc complet et son shortcode WordPress ne sont plus répétés en bas de page. Les aides ouvrent Charly ou Contacto, sans bouton WhatsApp.
