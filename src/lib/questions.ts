export type Question = { id: string; q: string; a: string[] };

/** Réponses communes à l'accueil et à la page d'aide. */
export const BEFORE: Question[] = [
  {
    id: 'comment-payer',
    q: 'Comment payer ?',
    a: [
      'Par Mobile Money, depuis votre téléphone. Le numéro à qui envoyer l’argent et le montant exact sont sur la page de votre commande.',
      'Une fois l’argent envoyé, collez-y le numéro de la transaction : c’est lui qui permet de retrouver votre paiement.',
    ],
  },
  {
    id: 'ou-sont-mes-acces',
    q: 'Où trouver mes identifiants ?',
    a: [
      'Sur la page de votre commande, dès qu’elle est livrée. Elle a un lien privé, gardé sur votre appareil.',
      'Avec un compte, vous la retrouvez sur n’importe quel téléphone ou ordinateur, dans « Mes pass ».',
    ],
  },
  {
    id: 'sans-compte',
    q: 'Faut-il créer un compte ?',
    a: [
      'Non. Votre nom et votre numéro WhatsApp suffisent pour commander.',
      'Le compte sert à retrouver vos pass partout, à les renouveler en deux gestes et à être prévenu avant la fin.',
    ],
  },
  {
    id: 'changer-mot-de-passe',
    q: 'Puis-je changer le mot de passe du service ?',
    a: [
      'Non, sauf si votre formule est un compte entier. Avec un profil, le compte est partagé : changer l’e-mail, le mot de passe ou les autres profils coupe l’accès de tout le monde.',
      'Le nom et l’image de votre propre profil, eux, sont à vous.',
    ],
  },
];

export const AFTER: Question[] = [
  {
    id: 'mot-de-passe-refuse',
    q: 'Le mot de passe est refusé',
    a: [
      'Copiez-le avec le bouton à côté, plutôt que de le recopier à la main. Vérifiez aussi que vous vous connectez au bon service, avec l’adresse e-mail affichée sur le pass.',
      'S’il est toujours refusé, ouvrez votre pass et touchez « Signaler un problème ». Le nouveau mot de passe s’affichera au même endroit.',
    ],
  },
  {
    id: 'trop-d-ecrans',
    q: 'On me dit que trop d’écrans sont utilisés',
    a: [
      'Votre formule indique le nombre d’écrans autorisés en même temps. Fermez le service sur vos autres appareils, attendez une minute, puis relancez.',
      'Si vous n’utilisez qu’un écran, signalez-le depuis votre pass.',
    ],
  },
  {
    id: 'renouveler',
    q: 'Comment renouveler mon pass ?',
    a: [
      'Ouvrez-le et touchez « Renouveler ». Vos accès restent les mêmes et les nouveaux jours s’ajoutent à ceux qui restent : renouveler en avance ne fait rien perdre.',
    ],
  },
  {
    id: 'mot-de-passe-oublie',
    q: 'J’ai oublié le mot de passe de mon compte PassPay',
    a: [
      'Touchez « Mot de passe oublié » sur la page de connexion. Vous recevrez sur WhatsApp, au numéro de votre compte, un lien pour en choisir un autre. Il sert une seule fois et dure 24 heures.',
    ],
  },
  {
    id: 'installer',
    q: 'Installer PassPay sur mon téléphone',
    a: [
      'Sur Android, ouvrez le menu de Chrome puis « Ajouter à l’écran d’accueil ». Sur iPhone, ouvrez le site dans Safari, touchez Partager puis « Sur l’écran d’accueil ».',
      'Sur iPhone, c’est aussi ce qui permet de recevoir les notifications.',
    ],
  },
];
