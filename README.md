# PassPay : site

Boutique d'abonnements en Next.js 16, React 19 et Tailwind 4. L'API est dans le dépôt `passpayback`.

## Pages

| Adresse | Contenu |
| --- | --- |
| `/` | Catalogue |
| `/abonnement/[slug]` | Choix de la formule et commande |
| `/commande/[jeton]` | Page privée d'une commande : paiement, puis accès |
| `/compte` | Espace client : pass, commandes, réglages |
| `/admin` | Espace vendeur : à faire, commandes, stock, clients, boutique |

## Organisation

- `src/app/api/[...path]` relaie les appels du navigateur vers l'API. Les jetons de session restent dans des cookies que les scripts de la page ne peuvent pas lire.
- `src/lib/art.ts` dessine le motif de chaque pass à partir de la couleur choisie par le vendeur. Aucun logo n'est utilisé.
- `src/app/globals.css` contient les objets du décor (pass, bons, tampons, cases à gratter) et leurs couleurs, claires et sombres.
- `public/sw.js` rend le site installable, affiche la page hors ligne et reçoit les notifications. Il ne garde rien de personnel.

Le catalogue est gardé une heure en cache, et refait aussitôt quand le vendeur modifie sa boutique.

## Variables

| Nom | Rôle |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Adresse de l'API |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site, à changer avec le nom de domaine |
| `PROXY_SECRET` | Le même que celui de l'API, 32 caractères minimum |
| `CRON_SECRET` | Protège les rappels lancés chaque matin par Vercel (`vercel.json`) |

`npm run dev` lance le site. L'API doit répondre pendant `npm run build`.
