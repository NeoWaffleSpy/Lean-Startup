export const APP_NAME = 'PRAM'
export const TODAY = '2026-12-08'
export const ARTISAN_ID = 'a1'
export const PERSONNE_PARCOURS = 'p6'

export const ROLE_LABELS = {
  artisan: 'Artisan',
  spip: 'SPIP',
  personne: 'Personne accompagnée',
  plateforme: 'Équipe plateforme',
}

export const AUTHORS = {
  artisan: 'Marc Lefèvre',
  spip: 'Mme Laurent (SPIP)',
  personne: 'Samir',
  plateforme: 'Équipe plateforme',
}

export const METIERS = ['Menuiserie', 'Plomberie', 'Électricité', 'Boulangerie', 'Mécanique', 'Couture', 'Maçonnerie', 'Peinture en bâtiment']

export const JOURS = [['lun', 'Lundi'], ['mar', 'Mardi'], ['mer', 'Mercredi'], ['jeu', 'Jeudi'], ['ven', 'Vendredi'], ['sam', 'Samedi']]
export const CRENEAUX = [['am', 'matin'], ['pm', 'après-midi']]
export const ATELIER_TYPES = { detention: 'En détention', domicile: "Chez l'artisan" }
export const ETABLISSEMENTS = ['CD de Valmont', 'MA de Lorval']

export const COMPETENCES = {
  Menuiserie: ['Sécurité au poste', 'Prise de mesures', 'Lecture de plan', 'Sciage', 'Assemblage', 'Ponçage et finitions'],
  Plomberie: ['Sécurité', 'Lecture de schéma', 'Coupe et cintrage', 'Raccords', 'Soudure', 'Mise en eau'],
  Électricité: ['Sécurité électrique', 'Lecture de schéma', 'Câblage', 'Tableau', 'Mise en service'],
  Boulangerie: ['Hygiène', 'Pétrissage', 'Façonnage', 'Cuisson', 'Viennoiserie'],
  Mécanique: ['Sécurité atelier', 'Diagnostic', 'Freinage', 'Vidange', 'Distribution'],
  Couture: ['Sécurité machine', 'Prise de mesures', 'Patronage', 'Coupe', 'Assemblage machine', 'Finitions main'],
}
export const competencesFor = (metier) => COMPETENCES[metier] || ['Sécurité', 'Gestes de base', 'Autonomie']

export const CONSENT_ITEMS = [
  ['carnet', 'Partage du carnet de progression avec mon parrain'],
  ['relais', 'Transmission de mon dossier à la sortie (SPIP milieu ouvert, France Travail)'],
  ['portfolio', 'Portfolio visible par les employeurs via un lien'],
  ['etude', "Être recontacté 6 mois après la sortie pour l'étude d'impact"],
]

const artisans = [
  { id: 'a1', nom: 'Marc Lefèvre', metier: 'Menuiserie', ville: 'Valmont', distance: 12, rayon: 30, dispos: ['mar-pm', 'jeu-pm'], ateliers: ['detention', 'domicile'], filleulsMax: 2, savoirFaire: ['Assemblage traditionnel', 'Lecture de plans', 'Finitions'], statut: 'validé', depuis: '2026-03-12' },
  { id: 'a2', nom: 'Sophie Marchal', metier: 'Plomberie', ville: 'Saint-Aubin', distance: 25, rayon: 40, dispos: ['lun-am', 'mer-am'], ateliers: ['detention'], filleulsMax: 1, savoirFaire: ['Sanitaire', 'Chauffage'], statut: 'validé', depuis: '2026-05-02' },
  { id: 'a3', nom: 'Yanis Haddad', metier: 'Électricité', ville: 'Valmont', distance: 8, rayon: 20, dispos: ['mer-am', 'mer-pm', 'ven-pm'], ateliers: ['detention', 'domicile'], filleulsMax: 2, savoirFaire: ['Habitat', 'Domotique'], statut: 'validé', depuis: '2026-02-20' },
  { id: 'a4', nom: 'Claire Dubois', metier: 'Boulangerie', ville: 'Lorval', distance: 38, rayon: 50, dispos: ['sam-am'], ateliers: ['domicile'], filleulsMax: 1, savoirFaire: ['Pain au levain', 'Viennoiserie'], statut: 'validé', depuis: '2026-01-15' },
  { id: 'a5', nom: 'Thomas Girard', metier: 'Mécanique', ville: 'Brennac', distance: 18, rayon: 30, dispos: ['jeu-am', 'ven-am'], ateliers: ['domicile'], filleulsMax: 2, savoirFaire: ['Entretien', 'Diagnostic'], statut: 'validé', depuis: '2026-06-01' },
  { id: 'a6', nom: 'Nadia Benali', metier: 'Couture', ville: 'Lorval', distance: 35, rayon: 40, dispos: ['lun-pm', 'mar-pm'], ateliers: ['detention'], filleulsMax: 2, savoirFaire: ['Retouche', 'Patronage'], statut: 'validé', depuis: '2026-01-08' },
  { id: 'a9', nom: 'Karim Ouali', metier: 'Électricité', ville: 'Brennac', distance: 30, rayon: 35, dispos: ['sam-am'], ateliers: ['domicile'], filleulsMax: 1, savoirFaire: ['Tertiaire'], statut: 'validé', depuis: '2026-07-10' },
  { id: 'a7', nom: 'Julien Perrin', metier: 'Maçonnerie', ville: 'Valmont', distance: 15, rayon: 25, dispos: ['mar-am'], ateliers: ['detention'], filleulsMax: 1, savoirFaire: ['Gros œuvre'], statut: 'en attente', depuis: '2026-11-30', docs: { identite: true, casier: true, assurance: false }, integration: 0.75 },
  { id: 'a8', nom: 'Élodie Roux', metier: 'Peinture en bâtiment', ville: 'Saint-Aubin', distance: 22, rayon: 30, dispos: ['jeu-pm'], ateliers: ['detention', 'domicile'], filleulsMax: 2, savoirFaire: ['Enduits', 'Papier peint'], statut: 'en attente', depuis: '2026-11-21', docs: { identite: true, casier: true, assurance: true }, integration: 1 },
]

const parcours = [
  { id: 'p1', personne: 'Julien Moreau', metier: 'Menuiserie', artisanId: 'a1', etab: 'CD de Valmont', stade: 'En cours', depuis: '2026-09-29', sortie: '2027-03-15', motivation: 'Reprendre une activité manuelle, a déjà travaillé sur des chantiers.' },
  { id: 'p7', personne: 'Yassine Amrani', metier: 'Menuiserie', artisanId: 'a1', etab: 'CD de Valmont', stade: 'En cours', depuis: '2026-11-24', sortie: '2027-09-01', motivation: 'Découvrir le travail du bois, projet de formation qualifiante.' },
  { id: 'p2', personne: 'David Petit', metier: 'Plomberie', artisanId: 'a2', etab: 'CD de Valmont', stade: 'En cours', depuis: '2026-10-12', sortie: '2027-05-02', motivation: 'Projet de CAP plombier à la sortie.' },
  { id: 'p3', personne: 'Mehdi Belkacem', metier: 'Électricité', artisanId: null, etab: 'CD de Valmont', stade: 'Demande', depuis: '2026-12-02', sortie: '2027-06-30', motivation: 'Souhaite préparer un CAP électricien, bases acquises en formation.' },
  { id: 'p4', personne: 'Lucas Fontaine', metier: 'Mécanique', artisanId: 'a5', etab: 'MA de Lorval', stade: 'Mise en relation', depuis: '2026-11-13', sortie: '2027-02-28', motivation: 'A travaillé dans un garage, veut reprendre ce métier.' },
  { id: 'p5', personne: 'Anthony Roche', metier: 'Boulangerie', artisanId: 'a4', etab: 'MA de Lorval', stade: 'Sortie prochaine', depuis: '2026-06-15', sortie: '2027-01-10', motivation: 'Projet de reconversion, très motivé par les horaires du matin.' },
  { id: 'p6', personne: 'Samir Kaci', metier: 'Couture', artisanId: 'a6', etab: 'MA de Lorval', stade: 'Relais', depuis: '2026-04-07', sortie: '2026-11-20', motivation: 'Souhaite travailler dans la retouche.', relais: { destinataire: 'France Travail', date: '2026-11-18' } },
]

const sessions = [
  { id: 's1', parcoursId: 'p1', artisanId: 'a1', date: '2026-12-10', heure: '14:00', duree: 2, salleId: 'sb', statut: 'confirmée' },
  { id: 's2', parcoursId: 'p1', artisanId: 'a1', date: '2026-12-17', heure: '14:00', duree: 2, salleId: 'sb', statut: 'proposée' },
  { id: 's12', parcoursId: 'p7', artisanId: 'a1', date: '2026-12-15', heure: '14:00', duree: 2, salleId: 'sb', statut: 'proposée' },
  { id: 's3', parcoursId: 'p1', artisanId: 'a1', date: '2026-12-01', heure: '14:00', duree: 2, salleId: 'sb', statut: 'réalisée' },
  { id: 's13', parcoursId: 'p7', artisanId: 'a1', date: '2026-12-03', heure: '14:00', duree: 2, salleId: 'sb', statut: 'réalisée' },
  { id: 's4', parcoursId: 'p1', artisanId: 'a1', date: '2026-11-24', heure: '14:00', duree: 2, salleId: 'sb', statut: 'réalisée' },
  { id: 's5', parcoursId: 'p1', artisanId: 'a1', date: '2026-11-17', heure: '14:00', duree: 2, salleId: 'sb', statut: 'annulée', annulePar: 'établissement', motif: "Mouvement dans l'établissement" },
  { id: 's9', parcoursId: 'p1', artisanId: 'a1', date: '2026-11-03', heure: '14:00', duree: 2, salleId: 'sb', statut: 'réalisée' },
  { id: 's10', parcoursId: 'p1', artisanId: 'a1', date: '2026-10-20', heure: '14:00', duree: 2, salleId: 'sb', statut: 'réalisée' },
  { id: 's11', parcoursId: 'p1', artisanId: 'a1', date: '2026-10-06', heure: '14:00', duree: 2.5, salleId: 'sb', statut: 'réalisée' },
  { id: 's6', parcoursId: 'p2', artisanId: 'a2', date: '2026-12-14', heure: '09:30', duree: 2, salleId: 'sm', statut: 'confirmée' },
  { id: 's7', parcoursId: 'p2', artisanId: 'a2', date: '2026-12-07', heure: '09:30', duree: 2, salleId: 'sm', statut: 'annulée', annulePar: 'artisan', motif: 'Indisponible' },
  { id: 's14', parcoursId: 'p5', artisanId: 'a4', date: '2026-12-12', heure: '09:00', duree: 3, salleId: 'sc', statut: 'confirmée' },
  { id: 's15', parcoursId: 'p6', artisanId: 'a6', date: '2026-10-19', heure: '14:00', duree: 2, salleId: 'sc', statut: 'réalisée' },
  { id: 's16', parcoursId: 'p6', artisanId: 'a6', date: '2026-11-02', heure: '14:00', duree: 2, salleId: 'sc', statut: 'réalisée' },
]

const observations = [
  { id: 'o1', sessionId: 's11', parcoursId: 'p1', date: '2026-10-06', competences: ['Sécurité au poste', 'Prise de mesures'], attitude: 'Très bonne', note: 'Première séance, très attentif aux consignes.' },
  { id: 'o2', sessionId: 's10', parcoursId: 'p1', date: '2026-10-20', competences: ['Sécurité au poste', 'Lecture de plan'], attitude: 'Correcte', note: '' },
  { id: 'o3', sessionId: 's9', parcoursId: 'p1', date: '2026-11-03', competences: ['Prise de mesures', 'Sciage'], attitude: 'Très bonne', note: 'Coupes droites réussies.' },
  { id: 'o4', sessionId: 's4', parcoursId: 'p1', date: '2026-11-24', competences: ['Sciage', 'Assemblage'], attitude: 'Très bonne', note: 'Premier assemblage tenon-mortaise.' },
  { id: 'o5', sessionId: 's13', parcoursId: 'p7', date: '2026-12-03', competences: ['Sécurité au poste'], attitude: 'Correcte', note: "Découverte de l'atelier." },
  { id: 'o6', sessionId: 's15', parcoursId: 'p6', date: '2026-10-19', competences: ['Patronage', 'Coupe'], attitude: 'Très bonne', note: '' },
  { id: 'o7', sessionId: 's16', parcoursId: 'p6', date: '2026-11-02', competences: ['Assemblage machine', 'Finitions main'], attitude: 'Très bonne', note: 'Veste terminée.' },
]

const integration = [
  { id: 'presentation', titre: 'Présentation du projet', duree: '5 min', done: true, contenu: ['Pourquoi des artisans en détention', 'Le rôle du SPIP et de la plateforme', 'Ce que l’on attend d’un parrain'] },
  { id: 'securite', titre: 'Règles de sécurité en détention', duree: '15 min', done: true, contenu: ['Contrôles à l’entrée et objets interdits', 'Comptage des outils en début et fin de séance', 'Conduite à tenir en cas d’incident'] },
  { id: 'formation', titre: 'Accompagner ce public', duree: '30 min', done: false, contenu: ['Poser un cadre bienveillant et clair', 'Ne jamais interroger sur les faits ou la condamnation', 'Encourager la progression, gérer les absences'] },
  { id: 'charte', titre: 'Signature de la charte du parrain', duree: '5 min', done: false, contenu: ['Respecter la confidentialité', 'Prévenir le SPIP de toute absence', 'Ne pas échanger hors de la messagerie de la plateforme', 'Ne rien remettre à la personne sans accord de l’établissement'] },
]

const acces = {
  autorisations: [{ etab: 'CD de Valmont', statut: 'Autorisation délivrée', date: '2026-03-12', valide: '2027-03-12' }],
  demande: {
    etab: 'MA de Lorval',
    etape: 1,
    documents: [
      { id: 'd1', nom: "Pièce d'identité", statut: 'reçu' },
      { id: 'd2', nom: "Photo d'identité", statut: 'reçu' },
      { id: 'd3', nom: 'Extrait de casier judiciaire (bulletin n°3)', statut: 'à fournir' },
      { id: 'd4', nom: "Attestation d'assurance responsabilité civile", statut: 'à fournir' },
    ],
  },
}
export const ACCES_ETAPES = ['Demande déposée', 'Pièces justificatives', 'Enquête administrative', "Décision du chef d'établissement", 'Accueil sécurité sur place']

const heures = [
  { id: 'h1', date: '2026-12-03', duree: 2, libelle: 'Séance Yassine Amrani', statut: 'en attente' },
  { id: 'h2', date: '2026-12-01', duree: 2, libelle: 'Séance Julien Moreau', statut: 'en attente' },
  { id: 'h3', date: '2026-11-24', duree: 2, libelle: 'Séance Julien Moreau', statut: 'validée' },
  { id: 'h4', date: '2026-11-03', duree: 2, libelle: 'Séance Julien Moreau', statut: 'validée' },
  { id: 'h5', date: '2026-10-20', duree: 2, libelle: 'Séance Julien Moreau', statut: 'validée' },
  { id: 'h6', date: '2026-10-06', duree: 2.5, libelle: 'Séance Julien Moreau', statut: 'validée' },
  { id: 'h7', date: '2026-07-31', duree: 12, libelle: 'Parcours précédent Romain Giraud', statut: 'validée' },
]

const attestations = [
  { id: 't1', titre: 'Attestation de bénévolat — 3e trimestre 2026', date: '2026-10-01' },
  { id: 't2', titre: 'Attestation de bénévolat — 2e trimestre 2026', date: '2026-07-01' },
]

const alertes = [
  { id: 'al1', type: 'Transfert', parcoursId: 'p2', date: '2026-12-05', detail: 'Transfert prévu vers le CP de Brennac le 15/01/2027. Prévoir la suite du parcours.', traitee: false },
  { id: 'al2', type: 'Libération anticipée', parcoursId: 'p5', date: '2026-12-03', detail: 'Aménagement de peine possible au 10/01/2027. Préparer le passage de relais.', traitee: false },
  { id: 'al3', type: 'Séance annulée', parcoursId: 'p2', date: '2026-12-06', detail: "Séance du 07/12 annulée par l'artisan (indisponible). À replanifier.", traitee: false },
  { id: 'al5', type: 'Parrain sans nouvelles', parcoursId: 'p4', date: '2026-12-07', detail: 'Aucune réponse de Thomas Girard à la mise en relation depuis 3 semaines.', traitee: false },
  { id: 'al4', type: 'Séance manquée', parcoursId: 'p1', date: '2026-11-17', detail: "Séance annulée par l'établissement (mouvement).", traitee: true },
]

const salles = [
  { id: 'sb', nom: 'Atelier bois', etab: 'CD de Valmont' },
  { id: 'sm', nom: 'Atelier polyvalent', etab: 'CD de Valmont' },
  { id: 'sc', nom: 'Salle de couture', etab: 'MA de Lorval' },
]

const creneaux = [
  { id: 'c1', salleId: 'sb', jour: 'mar', heure: '14:00–16:00', parcoursId: 'p1' },
  { id: 'c2', salleId: 'sb', jour: 'jeu', heure: '14:00–16:00', parcoursId: 'p7' },
  { id: 'c3', salleId: 'sb', jour: 'ven', heure: '09:00–11:00', parcoursId: null },
  { id: 'c4', salleId: 'sm', jour: 'lun', heure: '09:30–11:30', parcoursId: 'p2' },
  { id: 'c5', salleId: 'sm', jour: 'mer', heure: '14:00–16:00', parcoursId: null },
  { id: 'c6', salleId: 'sc', jour: 'lun', heure: '14:00–16:00', parcoursId: null },
  { id: 'c7', salleId: 'sc', jour: 'sam', heure: '09:00–12:00', parcoursId: 'p5' },
]

const materiel = [
  { id: 'm1', salleId: 'sb', outil: 'Scie à chantourner', quantite: 2, etat: 'Bon' },
  { id: 'm2', salleId: 'sb', outil: 'Ciseaux à bois (lot de 6)', quantite: 3, etat: 'Bon' },
  { id: 'm3', salleId: 'sb', outil: 'Rabot', quantite: 4, etat: 'Bon' },
  { id: 'm4', salleId: 'sb', outil: 'Serre-joints', quantite: 12, etat: 'Bon' },
  { id: 'm5', salleId: 'sb', outil: 'Perceuse sans fil', quantite: 2, etat: 'À réviser' },
  { id: 'm6', salleId: 'sb', outil: 'Mètre ruban', quantite: 6, etat: 'Bon' },
  { id: 'm7', salleId: 'sc', outil: 'Machine à coudre', quantite: 4, etat: 'Bon' },
  { id: 'm8', salleId: 'sc', outil: 'Ciseaux de coupe', quantite: 6, etat: 'Bon' },
]

const consignes = [
  'Outils comptés en début et en fin de séance, en présence du surveillant.',
  "Aucun outil ne sort de l'atelier.",
  'Lunettes et gants obligatoires sur les machines.',
  'Lames et forets rangés dans l’armoire fermée à clé.',
  "L'artisan signale immédiatement toute disparition.",
]

const conversations = [
  {
    id: 'c1', titre: 'Séances de Julien Moreau et Yassine Amrani', participants: ['spip', 'artisan'], messages: [
      { id: 'm1', role: 'spip', auteur: AUTHORS.spip, date: '2026-12-04 10:12', texte: "Bonjour M. Lefèvre, je vous propose le jeudi 17/12 à 14h à l'atelier bois pour la prochaine séance avec Julien Moreau. Vous pouvez accepter directement depuis votre agenda." },
      { id: 'm2', role: 'artisan', auteur: AUTHORS.artisan, date: '2026-12-04 12:40', texte: 'Bonjour, je regarde mon planning de chantier et je vous confirme dans la journée.' },
      { id: 'm3', role: 'spip', auteur: AUTHORS.spip, date: '2026-12-05 09:05', texte: "Parfait. J'ai aussi proposé le mardi 15/12 pour Yassine Amrani." },
    ],
  },
  {
    id: 'c3', titre: "Dossier d'accès — MA de Lorval", participants: ['artisan', 'plateforme'], messages: [
      { id: 'm4', role: 'plateforme', auteur: AUTHORS.plateforme, date: '2026-12-02 15:20', texte: "Bonjour Marc, il manque l'extrait de casier judiciaire (bulletin n°3) et l'attestation d'assurance pour finaliser votre demande d'accès." },
    ],
  },
  {
    id: 'c2', titre: 'Contrôle qualité — CD de Valmont', participants: ['spip', 'plateforme'], messages: [
      { id: 'm5', role: 'plateforme', auteur: AUTHORS.plateforme, date: '2026-12-06 11:00', texte: "Bonjour, deux annulations en plomberie ce mois-ci. Avez-vous besoin d'un artisan remplaçant ?" },
      { id: 'm6', role: 'spip', auteur: AUTHORS.spip, date: '2026-12-06 14:32', texte: 'Peut-être pour janvier, je vous tiens au courant après le transfert de David Petit.' },
    ],
  },
  {
    id: 'c4', titre: 'Nadia Benali (marraine)', participants: ['personne'], messages: [
      { id: 'm7', role: 'parrain', auteur: 'Nadia Benali', date: '2026-12-03 18:10', texte: 'Bravo pour ta première semaine de stage Samir ! Tu me raconteras.' },
      { id: 'm8', role: 'personne', auteur: AUTHORS.personne, date: '2026-12-03 20:02', texte: "Merci ! Le patron m'a mis sur les ourlets, c'est grâce aux séances." },
    ],
  },
  {
    id: 'c5', titre: 'M. Garnier (France Travail)', participants: ['personne'], messages: [
      { id: 'm9', role: 'partenaire', auteur: 'M. Garnier (France Travail)', date: '2026-11-21 09:30', texte: "Bonjour Samir, j'ai bien reçu votre dossier transmis par le SPIP. Rendez-vous le 14/12 à 10h à l'agence de Lorval." },
    ],
  },
  {
    id: 'c6', titre: 'Équipe plateforme', participants: ['personne', 'plateforme'], messages: [
      { id: 'm10', role: 'plateforme', auteur: AUTHORS.plateforme, date: '2026-11-25 10:00', texte: "Bonjour Samir, félicitations pour la fin de votre parcours. N'hésitez pas à compléter votre portfolio." },
    ],
  },
]

const consentements = {
  p6: { carnet: { ok: true, date: '2026-04-07' }, relais: { ok: true, date: '2026-11-10' }, portfolio: { ok: true, date: '2026-11-25' }, etude: { ok: false, date: null } },
  p1: { carnet: { ok: true, date: '2026-09-29' }, relais: { ok: false, date: null }, portfolio: { ok: false, date: null }, etude: { ok: false, date: null } },
  p7: { carnet: { ok: true, date: '2026-11-24' }, relais: { ok: false, date: null }, portfolio: { ok: false, date: null }, etude: { ok: false, date: null } },
  p2: { carnet: { ok: true, date: '2026-10-12' }, relais: { ok: false, date: null }, portfolio: { ok: false, date: null }, etude: { ok: true, date: '2026-10-12' } },
  p5: { carnet: { ok: true, date: '2026-06-15' }, relais: { ok: false, date: null }, portfolio: { ok: false, date: null }, etude: { ok: true, date: '2026-06-15' } },
}

const journal = [
  { id: 'j1', date: '2026-12-07 16:40', qui: 'Mme Laurent', role: 'spip', action: 'Consultation', objet: 'Profil de Mehdi Belkacem' },
  { id: 'j2', date: '2026-12-07 11:02', qui: 'Équipe plateforme', role: 'plateforme', action: 'Export', objet: 'Rapport financeurs (données agrégées)' },
  { id: 'j3', date: '2026-12-06 10:15', qui: 'M. Garnier', role: 'partenaire', action: 'Consultation', objet: 'Dossier de sortie Samir Kaci' },
  { id: 'j4', date: '2026-12-05 09:15', qui: 'Marc Lefèvre', role: 'artisan', action: 'Consultation', objet: 'Carnet Julien Moreau' },
  { id: 'j5', date: '2026-12-04 14:30', qui: 'Mme Laurent', role: 'spip', action: 'Proposition de séance', objet: 'Julien Moreau — 17/12/2026' },
  { id: 'j6', date: '2026-12-03 17:50', qui: 'Nadia Benali', role: 'artisan', action: 'Consultation', objet: 'Carnet Samir Kaci' },
  { id: 'j7', date: '2026-11-18 10:00', qui: 'Mme Laurent', role: 'spip', action: 'Transmission', objet: 'Dossier Samir Kaci → France Travail' },
  { id: 'j8', date: '2026-11-10 15:20', qui: 'Mme Laurent', role: 'spip', action: 'Consentement recueilli', objet: 'Samir Kaci — passage de relais' },
]

const litiges = [
  { id: 'l1', sujet: 'Séances annulées à répétition', parties: 'Sophie Marchal / CD de Valmont', ouvert: '2026-12-06', statut: 'Ouvert', detail: "Trois séances annulées en un mois, côté artisan et côté établissement. L'artisan signale des difficultés d'accès le lundi.", resolution: '' },
  { id: 'l2', sujet: 'Heures déclarées contestées', parties: 'Thomas Girard / Équipe plateforme', ouvert: '2026-11-28', statut: 'En cours', detail: '6 h déclarées pour une séance prévue de 2 h.', resolution: '' },
  { id: 'l3', sujet: 'Retard récurrent en atelier', parties: 'Yanis Haddad / SPIP Valmont', ouvert: '2026-10-15', statut: 'Clôturé', detail: 'Arrivées tardives signalées par le surveillant.', resolution: 'Créneau déplacé à 14h30 en accord avec tous.' },
]

const portfolio = [
  { id: 'pf1', titre: 'Veste en lin doublée', date: '2026-11-02', competences: ['Patronage', 'Assemblage machine'], description: 'Du patron à la finition, réalisée en atelier.', public: true },
  { id: 'pf2', titre: 'Série de retouches et ourlets', date: '2026-10-19', competences: ['Finitions main'], description: 'Dix pièces retouchées pour le vestiaire de la détention.', public: true },
  { id: 'pf3', titre: 'Sac cabas en toile', date: '2026-09-14', competences: ['Coupe'], description: 'Premier projet complet.', public: false },
]

const validations = [
  { comp: 'Sécurité machine', date: '2026-06-29', par: 'Nadia Benali' },
  { comp: 'Prise de mesures', date: '2026-07-20', par: 'Nadia Benali' },
  { comp: 'Patronage', date: '2026-09-14', par: 'Nadia Benali' },
  { comp: 'Coupe', date: '2026-10-19', par: 'Nadia Benali' },
  { comp: 'Assemblage machine', date: '2026-11-02', par: 'Nadia Benali' },
]

const personneAttestations = [
  { id: 'pa1', titre: 'Attestation de parcours — Couture (32 h)', date: '2026-11-18' },
  { id: 'pa2', titre: 'Attestation de compétences — Couture', date: '2026-11-18' },
]

export const initialState = {
  artisans, parcours, sessions, observations, integration, acces, heures, attestations,
  alertes, salles, creneaux, materiel, consignes, conversations, consentements, journal,
  litiges, portfolio, validations, personneAttestations,
  controles: {},
  exports: [{ id: 'e1', date: '2026-12-07 11:02', rapport: 'Bilan financeurs', periode: '2026', format: 'CSV' }],
  inventaire: { date: '2026-12-01 16:05', par: 'Marc Lefèvre' },
  prefs: { rappelSms: true, rappelNotif: true, seuilSemaines: 3 },
  contrepartieMode: 'defraiement',
  charte: null,
}

export const STATS = {
  '2026': {
    label: 'Année 2026', lances: 31, enCours: 22, abandons: 4, certifications: 7, emploi6m: 58,
    periodes: [['T1', 5], ['T2', 8], ['T3', 9], ['T4', 9]],
    issues: [['En cours', 22], ['Terminés', 5], ['Abandons', 4]],
    sorties: [['Emploi', 11], ['Formation', 4], ['En recherche', 3], ['Sans nouvelles', 1]],
    metiers: [['Menuiserie', 8, 1, 2], ['Couture', 6, 0, 2], ['Plomberie', 5, 1, 1], ['Électricité', 5, 1, 1], ['Boulangerie', 4, 0, 1], ['Mécanique', 3, 1, 0]],
  },
  all: {
    label: 'Depuis le lancement', lances: 48, enCours: 22, abandons: 7, certifications: 12, emploi6m: 61,
    periodes: [['T3 25', 6], ['T4 25', 11], ['T1 26', 5], ['T2 26', 8], ['T3 26', 9], ['T4 26', 9]],
    issues: [['En cours', 22], ['Terminés', 19], ['Abandons', 7]],
    sorties: [['Emploi', 17], ['Formation', 6], ['En recherche', 4], ['Sans nouvelles', 2]],
    metiers: [['Menuiserie', 13, 2, 4], ['Couture', 9, 1, 3], ['Plomberie', 8, 2, 2], ['Électricité', 8, 1, 2], ['Boulangerie', 6, 0, 1], ['Mécanique', 4, 1, 0]],
  },
}
