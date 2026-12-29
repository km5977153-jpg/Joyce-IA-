// BIAC CONSTRUCTION — Données initiales (Catalogues, Actualités & Conversations)
window.BIAC_ASSETS = {
  hero: "assets/images/hero-biac-tower.png",
  villa: "assets/images/villa-gombe-3d.png",
  immeuble: "assets/images/immeuble-commercial.png",
  plan: "assets/images/plan-architectural-r2.png",
  chantier: "assets/images/chantier-en-cours.png"
};

window.BIAC_INITIAL_PROJECTS = [
  {
    id: "proj-1",
    title: "Villa Contemporaine R+1 — La Gombe",
    category: "Maisons et villas",
    status: "Réalisations terminées",
    location: "Kinshasa — Gombe",
    surface: "420 m²",
    specs: "4 chambres autonomes • Piscine à débordement • Domotique & Solaire",
    description: "Résidence moderne de haut standing alliant baies vitrées panoramiques, pierre naturelle et finitions intérieures sur mesure.",
    imageKey: "villa"
  },
  {
    id: "proj-2",
    title: "Immeuble Résidentiel & Bureaux R+5",
    category: "Immeubles",
    status: "Construction commerciale",
    location: "Kinshasa — Boulevard du 30 Juin",
    surface: "2 850 m²",
    specs: "15 appartements • Plateau de bureaux • Parking souterrain 24 places",
    description: "Complexe mixte conçu selon les normes parasismiques et thermiques internationales avec ascenseur panoramique.",
    imageKey: "immeuble"
  },
  {
    id: "proj-3",
    title: "Plan Architectural & Modèle 3D — Villa R+2",
    category: "Architecture et plans",
    status: "Architecture et plans",
    location: "Étude BIM & Rendu 3D",
    surface: "560 m²",
    specs: "Plans d'exécution complets • Vues intérieures/extérieures 3D • Devis quantitatif",
    description: "Dossier architectural détaillé prêt à bâtir : fondations, élévations, distribution électrique, plomberie et maquette 3D.",
    imageKey: "plan"
  },
  {
    id: "proj-4",
    title: "Résidence Les Palmiers — Chantier Gros Œuvre",
    category: "Chantiers en cours",
    status: "Rénovation",
    location: "Kinshasa — Ngaliema",
    surface: "780 m²",
    specs: "Avancement 68% • Contrôle qualité béton • Livraison prévue T2",
    description: "Suivi hebdomadaire rigoureux par les ingénieurs BIAC CONSTRUCTION avec reporting photographique transparent au client.",
    imageKey: "chantier"
  }
];

window.BIAC_INITIAL_NEWS = [
  {
    id: "news-fb-101",
    fbPostId: "fb_biac_2026_101",
    source: "Facebook Officiel",
    author: "BIAC CONSTRUCTION",
    date: "15 Déc 2026 • 10:30",
    title: "Livraison officielle d'une villa moderne R+1 à La Gombe",
    content: "Nos équipes ont remis les clés d'une nouvelle réalisation architecturale à Kinshasa. Qualité des matériaux, respect des délais et élégance durable : bâtir plus beau qu'avant.",
    imageKey: "villa",
    comments: [
      { author: "Jean-Marc K.", text: "Félicitations à toute l'équipe BIAC, finition impeccable !" }
    ]
  },
  {
    id: "news-app-102",
    fbPostId: "app_biac_2026_102",
    source: "Direction Générale & Facebook",
    author: "Monsieur Gloire Bendelo (DG)",
    date: "14 Déc 2026 • 16:15",
    title: "Lancement de notre service d'études architecturales 3D sur mesure",
    content: "Visualisez votre future maison ou immeuble avant même le premier coup de pioche grâce à nos plans architecturaux détaillés et nos rendus 3D photoréalistes.",
    imageKey: "plan",
    comments: []
  }
];

window.BIAC_INITIAL_CHATS = {
  client1: {
    clientId: "client1",
    clientName: "Alain Mukendi (Client 1)",
    location: "Ngaliema, Kinshasa",
    dimensions: "25m x 30m (750 m²)",
    needType: "Construction Villa R+1 + Plan 3D",
    privateChannelActive: true,
    messages: [
      {
        senderRole: "client",
        senderName: "Alain Mukendi",
        text: "Bonjour Monsieur le Directeur Général, j'ai un terrain de 25m x 30m à Ngaliema et je souhaite bâtir une villa moderne R+1 avec piscine.",
        time: "09:42"
      },
      {
        senderRole: "dg",
        senderName: "M. Gloire Bendelo (DG)",
        text: "Bonjour M. Mukendi. Bienvenue chez BIAC CONSTRUCTION. Nous pouvons démarrer par le relevé du terrain et l'esquisse architecturale 3D dès cette semaine.",
        time: "09:50"
      }
    ]
  },
  client2: {
    clientId: "client2",
    clientName: "Chantal Kabongo (Client 2)",
    location: "Limete, Kinshasa",
    dimensions: "20m x 40m (800 m²)",
    needType: "Immeuble Commercial R+3",
    privateChannelActive: false,
    messages: [
      {
        senderRole: "client",
        senderName: "Chantal Kabongo",
        text: "Bonjour, je cherche un devis estimatif pour un immeuble commercial R+3 à Limete.",
        time: "11:15"
      }
    ]
  }
};
