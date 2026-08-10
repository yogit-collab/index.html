# Pixlove — site vitrine

Site vitrine du studio de photographie Pixlove (Rabat & Casablanca).
**Un seul fichier : `index.html`.** Tout est dedans — HTML, CSS et JavaScript.
Aucun framework, aucun build, aucun `npm install`.

Seules ressources externes : les polices Google Fonts, les images de démonstration
`placehold.co` et l'iframe Google Maps. Les icônes sont des SVG écrits directement
dans le code.

---

## Mise en ligne sur Netlify

1. Pousser le dossier sur GitHub.
2. Sur Netlify : **Add new site → Import an existing project**, choisir le dépôt.
3. Réglages de build :
   - **Base directory** : `pixlove-site` (ou vide si le dossier est à la racine du dépôt)
   - **Build command** : *laisser vide*
   - **Publish directory** : `.`
4. Déployer. C'est tout — le `netlify.toml` fourni contient déjà ces réglages.

Chaque `git push` redéploie le site automatiquement.

---

## Ce qu'il faut modifier

### 📞 Le numéro de téléphone

Le numéro apparaît à **8 endroits** dans le fichier. Cherchez `610387067` dans
`index.html` et remplacez chaque occurrence :

| Où | À quoi ça sert |
|---|---|
| `const WHATSAPP_NUMERO = '212610387067';` (dans le `<script>`) | numéro qui reçoit les réservations du formulaire |
| `href="https://wa.me/212610387067..."` (bouton flottant + footer) | bouton WhatsApp vert en bas à droite |
| `href="tel:+212610387067"` (menu, contact, footer) | numéro cliquable |
| `"telephone": "+212610387067"` (JSON-LD) | référencement Google |

> Format WhatsApp : indicatif pays **sans** `+` ni espaces → `212` + numéro sans le `0`.
> Exemple : `06 10 38 70 67` → `212610387067`.

### 📍 L'adresse et les horaires

- **Section Contact** : bloc `<!-- 10. CONTACT -->`, l'adresse et les horaires sont en clair.
- **Carte Google Maps** : dans l'`<iframe>`, remplacez l'adresse dans l'URL :
  `https://www.google.com/maps?q=VOTRE+ADRESSE&output=embed`
- **JSON-LD** (en haut du fichier) : `streetAddress`, `postalCode`, `geo` (latitude/longitude)
  et `openingHoursSpecification`. C'est ce qui alimente la fiche Google.
- **Footer** et **menu mobile** : rappellent aussi l'adresse et les horaires.

### 🖼️ Les images

Toutes les images sont des placeholders `https://placehold.co/…`.
Chaque emplacement est signalé par un commentaire `▸ REMPLACER` dans le code.

1. Créez un dossier `images/` à côté de `index.html`.
2. Remplacez chaque `src="https://placehold.co/…"` par `src="images/votre-photo.webp"`.
3. **Gardez et adaptez l'attribut `alt`** : il décrit la photo pour Google et pour les
   personnes malvoyantes.

Emplacements et formats conseillés :

| Emplacement | Format | Taille conseillée |
|---|---|---|
| Photo de fond du hero | paysage | 2000 px de large min. |
| 6 cartes « Nos séances » | 4/3 | 1000 × 750 |
| Studio — photo principale | portrait 4/5 | 900 × 1125 |
| Studio — petite photo | carré | 500 × 500 |
| Galerie (12 photos) | **hauteurs variées** | ~600 px de large |
| `og:image` (partage réseaux sociaux) | paysage | 1200 × 630 |

> Dans la galerie, gardez des hauteurs différentes : c'est ce qui crée l'effet
> « masonry ». Et **ne touchez pas à l'attribut `data-cat`** de chaque photo,
> c'est lui qui fait fonctionner les filtres (`grossesse`, `nouveau-ne`,
> `cake-smash`, `enfant`, `famille`, `couple`).

Pensez à compresser les photos (format `.webp`, ~200 Ko max) : la quasi-totalité
des visiteurs sont sur téléphone, en 4G.

### 🎨 Les couleurs

Tout est regroupé dans le bloc `:root` en haut de la balise `<style>`.
Changez une valeur, elle se propage à tout le site :

```css
--creme:      #FDF9F4;   /* fond principal */
--creme-2:    #F6EDE4;   /* fond des sections alternées */
--rose:       #EFDCD7;   /* rose poudré désaturé */
--rose-2:     #E3C7C1;   /* rose poudré plus soutenu */
--accent:     #9E5A50;   /* terracotta — boutons, prix, éléments actifs */
--accent-dark:#834840;   /* survol des boutons */
--ink:        #3B322E;   /* texte principal */
--r:          20px;      /* arrondi des coins */
```

Les polices se changent au même endroit (`--serif` pour les titres, `--sans` pour le
texte) — sans oublier de mettre à jour le `<link>` Google Fonts dans le `<head>`.

### 🌙 Le stand du Ramadan

Dans le `<script>`, tout en haut :

```js
const RAMADAN_ACTIF = false;
```

Passez-le à `true` pendant le mois de Ramadan : l'option **« Stand Mall du Carrousel »**
apparaît alors dans l'étape 2 du formulaire de réservation. Repassez-le à `false`
ensuite — l'option disparaît et redevient non sélectionnable.

### 💰 Les tarifs, les textes, les avis

Tout est écrit en clair dans le HTML, sans base de données :

- **Prix des séances** : section `<!-- 3. NOS SÉANCES -->` (cartes) **et** étape 1 du
  formulaire (`data-prix="1 200 DH"`, repris dans le message WhatsApp). Pensez aux deux.
- **Formules** : section `<!-- 7. TARIFS -->`. Pour déplacer la mise en avant, bougez la
  classe `plan--feature` et le `<span class="plan__badge">` sur une autre carte.
- **Avis** : section `<!-- 8. AVIS -->`. Pour ajouter un témoignage, dupliquez un bloc
  `<div class="slide">` — les pastilles de navigation se génèrent toutes seules.
- **FAQ** : section `<!-- 9. FAQ -->`. Pour ajouter une question, dupliquez un
  `.faq__item` en incrémentant les `id` (`faq-6` / `faq-btn-6`).
- **Créneaux horaires** : étape 3 du formulaire, un `<button class="slot">` par créneau.

---

## Comment fonctionne la réservation

Il n'y a **pas de serveur ni de base de données**. Le formulaire :

1. fait choisir la séance, le lieu, la date et le créneau, puis les coordonnées ;
2. valide chaque étape en français (téléphone marocain `06`/`07`, dates passées et
   dimanches refusés, email vérifié s'il est renseigné) ;
3. affiche un récapitulatif sur la page ;
4. ouvre WhatsApp avec le message déjà rédigé — la cliente n'a plus qu'à appuyer sur
   « Envoyer ».

**Conséquence importante :** tant que la cliente n'appuie pas sur « Envoyer » dans
WhatsApp, vous ne recevez rien. Les demandes arrivent donc toujours dans votre
WhatsApp habituel, jamais par email.

Le champ email et le message sont facultatifs : s'ils sont vides, la ligne
correspondante est simplement retirée du message WhatsApp.

---

## Bon à savoir

- **Mobile d'abord** : le site est conçu pour 375 px de large, puis élargi pour tablette
  et ordinateur. Testez toujours vos modifications sur téléphone en premier.
- **Accessibilité** : les animations d'apparition sont désactivées automatiquement pour
  les personnes ayant activé « réduire les animations » sur leur téléphone.
- **Référencement** : le bloc JSON-LD en haut du fichier décrit le studio à Google
  (adresse, horaires, note 4,9/5 sur 87 avis). Mettez à jour le nombre d'avis de temps
  en temps — n'y inscrivez que des chiffres réels, sous peine de pénalité Google.
- **Avant la mise en ligne** : remplacez `https://www.pixlove.ma/` par votre vrai domaine
  dans les balises `og:url`, `canonical` et `url` du JSON-LD.
