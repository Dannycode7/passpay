# PassPay : site

Boutique d'abonnements en Next.js 16 et Tailwind 4. L'API est dans le dépôt `passpayback`.

- `/` : catalogue
- `/abonnement/[slug]` : choix de la formule et commande
- `/commande/[token]` : suivi privé, puis identifiants du client
- `/admin` : commandes, livraison des accès et catalogue

## Variables

| Nom | Rôle |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Adresse de l'API |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site |
| `NEXT_PUBLIC_WHATSAPP` | Numéro du vendeur, chiffres seulement |

`npm run dev` lance le site. L'API doit répondre pendant `npm run build`.
