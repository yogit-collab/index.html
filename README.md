# AXIOME — site vitrine

Site d'agence en un seul fichier : `index.html`. Ouvrez-le dans un navigateur, il n'y a rien à installer.

## Ce qu'il contient

React 18 (UMD, sans JSX ni Babel) et Tailwind CSS, chargés depuis un CDN. Aucune autre dépendance,
aucune image externe : les vignettes de projets sont des SVG générés dans la page.

- Compteurs, apparitions au scroll et remplissage de la timeline via `IntersectionObserver`
- `prefers-reduced-motion` respecté : animations coupées, valeurs finales affichées d'emblée
- Modale projet accessible (Échap, clic extérieur, piège à focus, focus restitué)
- Formulaire validé en direct, messages d'erreur explicites, navigation clavier complète
- Contrastes vérifiés AA sur l'ensemble des paires texte / fond

## Passer en production

Deux points à traiter avant mise en ligne :

1. **Tailwind** — remplacer le CDN (compilateur JIT chargé dans le navigateur) par une feuille compilée :

   ```sh
   npx tailwindcss -i tailwind-entry.css -o app.css --minify
   ```

   La configuration à reprendre est celle déclarée en tête d'`index.html`. Le CSS réellement
   utilisé par la page pèse environ 16 Ko non compressé.

2. **Formulaire** — il n'est relié à aucun back-end. Le point d'insertion est signalé dans
   `handleSubmit` : y placer le `fetch` vers votre endpoint et passer `status` à `'sent'`
   à la résolution de la promesse.

Les comptes réseaux sociaux, l'adresse e-mail et le numéro WhatsApp sont des valeurs de
démonstration, à remplacer dans les constantes `SOCIALS` et `CONTACT`.
