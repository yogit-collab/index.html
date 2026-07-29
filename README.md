# Assiette — Hay Riad, Rabat

Site vitrine pour le restaurant **Assiette**, Hay Riad (Rabat). Un seul fichier,
`index.html` : pas de build, pas de dépendances, pas de requête externe.

Ouvrez `index.html` dans un navigateur, ou déployez le fichier tel quel
(GitHub Pages, Netlify, n'importe quel hébergeur statique).

## Ce qu'il y a dedans

- Hero plein écran, chiffres clés, bandeau défilant
- Notre histoire · Carte (4 catégories, filtrable) · Incontournables · En salle
- Adresse, horaires, contact, carte
- Formulaire de réservation qui compose un message **WhatsApp** (aucun serveur requis)
- **FR / EN / AR** avec passage automatique en RTL pour l'arabe, choix mémorisé
- Responsive, accessible au clavier, respecte `prefers-reduced-motion`
- La carte s'imprime proprement (`Cmd/Ctrl + P`)

## À remplacer avant la mise en ligne

Ces valeurs sont des **exemples** — mettez les vraies :

| Quoi | Où |
|---|---|
| Numéro WhatsApp | `const WHATSAPP = "212600000000"` dans le `<script>` |
| Téléphone | `tel:+212537000000` et la clé `book.hint` (les 3 langues) |
| E-mail | `mailto:bonjour@assiette.ma` |
| Adresse exacte | clé `visit.addr` (les 3 langues) + le lien Google Maps |
| Horaires | clés `visit.hours.1/2/3` |
| Année d'ouverture, couverts | bloc `.stats` dans le HTML |
| Instagram | lien dans le `<footer>` |

## Modifier la carte

Les plats sont dans le tableau `DISHES` du `<script>`. Une ligne par plat :

```js
{c:"plats", p:110, star:true,
 fr:["Tajine de poulet beldi","Citron confit maison, olives violettes…"],
 en:["Beldi chicken tagine","House preserved lemon, violet olives…"],
 ar:["طاجين الدجاج البلدي","ليمون مصبر، زيتون بنفسجي…"]},
```

- `c` — catégorie : `entrees`, `plats`, `desserts`, `boissons`
- `p` — prix en dirhams
- `veg: true` — ajoute le badge végétarien · `star: true` — badge signature

Les prix des trois cartes « Incontournables » sont dans le HTML
(`data-price="110"`), le symbole monétaire suit la langue.

## Photos

Les blocs `.ph` sont des aplats CSS qui tiennent la place des photos.
Pour mettre une vraie image, remplacez :

```html
<div class="ph"><i>Photo — la terrasse</i></div>
```

par :

```html
<img src="images/terrasse.jpg" alt="La terrasse d'Assiette" class="ph-img">
```

et donnez-lui le même `border-radius` / `aspect-ratio` que le bloc remplacé.
Pour la photo du hero, ajoutez un `background-image` sur `.hero-bg` — les
dégradés, le grain et le vignettage par-dessus sont déjà réglés pour une photo.

## Textes

Tout le texte visible passe par le dictionnaire `I18N` (`fr`, `en`, `ar`) :

- `data-i18n="clé"` → texte simple
- `data-i18n-html="clé"` → texte contenant du HTML (`<span class="hl">`, `<br>`)
- `data-i18n-ph="clé"` → placeholder de champ

Les nombres latins en contexte arabe (heures, téléphone) sont isolés dans des
`<bdi dir="ltr">` pour éviter que le bidi les inverse.
