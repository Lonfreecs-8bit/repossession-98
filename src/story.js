// Textes de la nuit 1 (bibles étapes 5 et 6). Modifier ici sans toucher au code.

export const HENRI = {
  name: 'HENRI DELMAS',
  greeting: "Bonsoir. Vous êtes en avance... ou alors c'est mon réveil qui retarde depuis octobre. Faites comme chez vous. De toute façon, ce n'est presque plus chez moi.",
  menu: ["[1] Parler de l'appartement", '[2] Demander pour la machine', '[3] Demander pour la photo', '[4] Fermer'],
  answers: [
    [
      'C\'est un peu étroit, je sais. Mais les murs tiennent bien le silence.',
      "On m'a dit que je n'habitais plus ici. C'est curieux, j'ai pourtant encore les clés dans ma poche.",
    ],
    [
      "La petite verte sur le bureau ? C'est une Olivetti. Elle appartenait à mon atelier avant qu'ils ne mettent des écrans partout.",
      "J'écris à la Caisse tous les mardis pour leur prouver que je respire encore. Si vous la prenez... il faudra que j'écrive au crayon. Ils ne lisent jamais le crayon.",
    ],
    [
      "C'était à Dieppe, en 86. Il faisait froid, mais Claire voulait absolument qu'on voie la mer derrière nous.",
      "Ne la regardez pas trop près. À force, les visages s'effacent tout seuls. C'est peut-être pour ça qu'elle ne vaut que cinq euros.",
    ],
  ],
  // Répliques quand l'objet a déjà été saisi et que l'on reparle à Henri
  reactive: {
    obj_08_photo_frame: "Vous avez pris la mer. C'est drôle, le buffet paraît beaucoup plus grand sans elle.",
    obj_11_typewriter: "Je n'entends plus le cliquetis du rouleau. La nuit va être très longue.",
    obj_01_tv: 'La neige faisait une belle lumière bleue. Maintenant il fait juste noir.',
  },
  // Réaction à distance, depuis la chambre, au moment de la saisie
  distant: {
    obj_01_tv: 'Ah. La télévision vient de s\'éteindre. Enfin, de partir.',
  },
  final: 'Le vingt-neuf février... Je savais bien que cette année avait un jour de trop. Merci, monsieur. Je vais pouvoir finir ma lettre.',
};

export const PAPERS = {
  menu: ['[1] Avis de Saisie-Vente', '[2] Lettre Caisse de Retraite', '[3] Facture impayée', '[4] Fermer'],
  docs: [
    {
      id: 'doc_01_seizure_notice', title: 'AVIS DE SAISIE-VENTE N°98-402',
      text: "ÉTUDE D'HUISSIERS DE NUIT — SECTEUR B.\nDébiteur : DELMAS Henri, Appt 402.\nMandat exécutoire signé le : 29 FÉVRIER 1998.\nMontant à recouvrer : 600 €.",
    },
    {
      id: 'doc_02_pension_letter', title: 'CAISSE NATIONALE DE RETRAITE',
      text: 'Objet : Suspension définitive des versements.\nSuite au décès enregistré au dossier DELMAS (Réf. 402-C), vos droits sont clôturés. Toute réclamation doit être dactylographiée.',
    },
    {
      id: 'doc_03_unpaid_bill', title: 'QUITTANCE DE LOYER IMPAYÉE (7e MOIS)',
      text: "Résidence Les Bétons — Étage 4.\nSolde dû : 4 120 F (628 €).\nMention manuscrite au crayon par Henri : 'J'ai envoyé la lettre mardi. Toujours rien.'",
    },
  ],
};

export const LOOPHOLE = {
  action: '[ ENREGISTRER UN VICE DE FORME ]',
  question: 'Quelle ligne du mandat est irrégulière ?',
  choices: [
    { label: 'A. Débiteur : DELMAS Henri', ok: false, feedback: 'Nom conforme au mandat.' },
    { label: 'B. Date : 29 FÉVRIER 1998', ok: true, feedback: "VICE DE FORME ENREGISTRÉ — 1998 n'est pas bissextile." },
    { label: 'C. Montant : 600 €', ok: false, feedback: 'Montant conforme au quota.' },
  ],
  confirm: 'Vice de forme enregistré : date inexistante (29/02/1998). Saisie de l\'appartement 402 ANNULÉE.',
};

export const REPORT = {
  header: 'ÉTUDE DE SAISIE NOCTURNE — BILAN NUIT 01',
  sector: 'IMMEUBLE B — APPARTEMENT 402 (DELMAS H.)',
  statusDone: 'EXÉCUTÉ',
  statusCancelled: 'ANNULÉ — VICE DE FORME 29/02/1998',
  verdicts: {
    validated: { stamp: '[ QUOTA VALIDÉ ]', color: '#1F5A2A', note: "Travail propre. L'appartement 402 est désormais conforme au vide réglementaire. Prime maintenue." },
    warning: { stamp: '[ QUOTA NON ATTEINT — AVERTISSEMENT 1/3 ]', color: '#A81E18', note: 'Vice de forme transmis au greffe. Rendement nul cette nuit. Ne faites pas de zèle juridique, vous êtes payé pour tamponner, pas pour lire.' },
    irregular: { stamp: '[ DOSSIER IRRÉGULIER ]', color: '#A86A10', note: 'Vous avez effacé des biens avant d\'annuler le mandat. Les objets ne peuvent pas être restitués. Évitez ce genre de désordre.' },
    // Cas non prévu par la bible : rentrer sans quota et sans avoir annulé
    short: { stamp: '[ QUOTA NON ATTEINT — AVERTISSEMENT 1/3 ]', color: '#A81E18', note: 'Mandat valide, quota manqué. Vous avez visité, vous n\'avez pas travaillé. Avertissement consigné.' },
  },
  replay: '[ REJOUER LA NUIT 1 ]',
};

export const ELEVATOR = {
  label: 'Ascenseur — 4e étage',
  confirm: 'TERMINER LA NUIT 1 ET ENVOYER LE RAPPORT ?',
};
