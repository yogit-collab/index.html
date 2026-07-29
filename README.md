# ÉLAN — site vitrine mode

Site vitrine monopage pour une marque de prêt-à-porter haut de gamme.
Design épuré et silencieux : noir, blanc, gris, typographie fine très espacée,
beaucoup de blanc, animations discrètes.

HTML / CSS / JavaScript natifs — **aucune dépendance, aucun build**.
Ouvrir `index.html` dans un navigateur suffit.

---

## Structure

```
.
├── index.html                  Page complète, commentée section par section
├── assets/
│   ├── css/
│   │   ├── variables.css       ← Couleurs, typo, espacements, durées
│   │   ├── base.css            Reset, typographie, accessibilité, utilitaires
│   │   ├── layout.css          Header, hero, catégories, produits, éditorial, footer
│   │   └── components.css      Boutons, images, cartes produit, formulaire, reveal
│   └── js/
│       ├── header.js           Header au scroll, menu mobile, recherche
│       ├── reveal.js           Apparition en fondu au défilement
│       └── main.js             Fondu des images, newsletter, année du footer
└── README.md
```

L'ordre de chargement des CSS compte : `variables` → `base` → `layout` → `components`.

---

## Personnaliser

### Couleurs, typographie, animations

Tout est dans `assets/css/variables.css`. Quelques exemples :

| Variable          | Effet                                                    |
| ----------------- | -------------------------------------------------------- |
| `--c-ink`         | Le « noir » de la marque (texte, filets, boutons)        |
| `--c-cream`       | Fond de la section éditoriale                            |
| `--font-sans`     | Pile typographique — ajouter Futura ou Neue Haas en tête |
| `--ls-wide`       | Interlettrage des capitales (la signature du style)      |
| `--section-y`     | Respiration verticale entre les sections                 |
| `--dur-image`     | Vitesse du zoom au survol des images                     |
| `--zoom-hover`    | Amplitude du zoom (1.045 par défaut)                     |

### Textes

Dans `index.html`, chaque bloc modifiable est signalé par un commentaire
`<!-- ==== ÉDITABLE : … ==== -->` : nom de la marque, menu, hero, catégories,
produits, textes éditoriaux, newsletter, liens du footer.

### Ajouter un produit

Dupliquer un bloc `<a class="product media-zoom reveal">` dans la grille
`.products`. La cascade d'apparition s'ajuste toute seule.

### Page sans hero

Ajouter l'attribut `data-solid` au `<header>` : il reste blanc en permanence
au lieu d'être transparent au chargement.

### Newsletter

`assets/js/main.js` valide l'adresse puis affiche un message. Aucun envoi
réel : brancher un `fetch()` vers votre service d'e-mailing à l'endroit
indiqué en commentaire.

---

## Images

Les visuels pointent vers Unsplash (`images.unsplash.com`) avec `srcset` pour
servir la bonne résolution selon l'écran. Pour en remplacer une, changer l'URL
dans les attributs `src` **et** `srcset` du bloc concerné.

Format employé :

```
https://images.unsplash.com/photo-<ID>?auto=format&fit=crop&w=<largeur>&q=80
```

Si une image ne se charge pas, le cadre gris de réserve reste affiché : la mise
en page ne bouge pas et le rendu reste volontaire. En production, héberger les
photos définitives dans `assets/img/` plutôt que de dépendre d'un service tiers.

---

## Détails techniques

- **Mobile-first** : les media queries ajoutent des colonnes, elles ne corrigent rien.
- **Aucun saut de mise en page** : chaque image a un ratio fixe (`aspect-ratio`).
- **Sans JavaScript** : tout le contenu reste lisible (voir le `<noscript>`).
- **Accessibilité** : lien d'évitement, `aria-*` sur le menu et la recherche,
  fermeture par `Échap`, focus rendu au bouton d'origine, focus visible au clavier.
- **`prefers-reduced-motion`** : les animations sont désactivées si le système le demande.
- **Performance** : pas de webfont, images en `loading="lazy"` (sauf le hero,
  en `fetchpriority="high"`), scripts en `defer`.
