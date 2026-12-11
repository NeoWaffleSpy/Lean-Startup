# PRAM — Stack technique et architecture

*Programme de Réinsertion par l'Artisanat et les Métiers*

Ce document décrit deux choses : ce qui a été construit pour le démonstrateur (POC), et une proposition d'architecture pour l'application finale.

---

## 1. Le démonstrateur actuel

### Objectif

Montrer le parcours complet aux partenaires (établissements, SPIP, artisans, financeurs) sans serveur ni vraies données. Tout tourne dans le navigateur, avec des données fictives.

### Stack

| Couche | Choix | Rôle |
|---|---|---|
| Interface | **React 19** | Composants des 3 espaces, de la landing et de la page de connexion |
| Build | **Vite 7** + `@vitejs/plugin-react` | Serveur de dev, build statique dans `dist/` |
| Routage | Routeur maison par hash (`src/router.js`) | URL `#/role/page`, compatible avec un hébergement statique sans réécriture d'URL |
| État | Context React + `localStorage` (`src/store.jsx`) | Données fictives (`src/data.js`) copiées dans le navigateur, modifiables, réinitialisables |
| Styles | CSS natif (`index.css`, `landing.css`) | Variables CSS, thème par rôle (`.theme-artisan`, `.theme-spip`, `.theme-personne`), `color-mix()` |
| Typographie | `@fontsource/roboto` (300 et 700) | Police auto-hébergée, aucun appel à Google Fonts |
| Identité | `src/Logo.jsx` | Logo et icône en SVG, palette Rose pâle, Vert, Orange, Bordeau, Bleu |
| CI/CD | GitHub Actions (`.github/workflows/ci-cd.yml`) | `npm ci` puis `npm run build` sur chaque PR ; déploiement sur **GitHub Pages** depuis `main` |
| Design | Figma | Wireframes des 3 espaces, landing et connexion, user flow, variables de couleur |

### Limites assumées du POC

- **Données :** aucun backend. Les données sont fictives et restent dans le navigateur.
- **Connexion :** pas d'authentification. La page « Se connecter » sert seulement à choisir un rôle.
- **Droits :** ils sont simulés à l'affichage. Rien n'empêche techniquement de lire une autre vue.
- **Services :** pas de vraies notifications (SMS, e-mail) ni d'échanges avec des services tiers.

---

## 2. L'application finale : contraintes spécifiques

Le contexte de PRAM (personnes détenues, administration pénitentiaire, artisans mentors) impose des contraintes plus fortes qu'une application classique.

### 2.1 Données sensibles et RGPD

- **Article 10 du RGPD :** les données relatives aux condamnations et infractions ne peuvent être traitées que sous le contrôle de l'autorité publique. PRAM **ne stocke jamais** le motif de condamnation ni la situation pénale. Ces données restent dans les outils du ministère de la Justice (GENESIS, APPI).
- **Minimisation :** le dossier contient seulement nom, prénom, métier visé, motivation et date de sortie prévue. Il ne contient ni adresse, ni numéro d'écrou, ni situation familiale.
- **Consentement explicite et révocable** pour chaque partage : carnet de progression avec le parrain, relais à la sortie, portfolio public, étude d'impact. Chaque consentement est horodaté.
- **Traçabilité :** chaque consultation de dossier est enregistrée dans un journal d'accès. La personne peut consulter ce journal.
- **AIPD obligatoire** (analyse d'impact relative à la protection des données) : données de personnes vulnérables, à grande échelle, avec croisement d'acteurs.
- **Durées de conservation** définies par catégorie, avec purge automatique (par exemple, dossier anonymisé 2 ans après la fin du parcours).
- **Hébergement en France ou dans l'UE.** Une offre qualifiée **SecNumCloud** est recommandée si le ministère de la Justice devient partenaire.

### 2.2 Accès au numérique en détention

- La personne détenue **n'a pas Internet** en cellule. Pendant la détention, son espace passe par :
  - le **livret de progression imprimable** remis par l'organisation interne ;
  - à terme, la **tablette en cellule** du programme « Numérique en détention » (NED). C'est un environnement fermé, sans accès libre au web. Il faudra une intégration spécifique, à valider avec la DAP.
- **Après la sortie**, la personne active son compte et retrouve son parcours, ses attestations et son portfolio.

### 2.3 Utilisateurs et usages

- **Artisans :** usage sur **téléphone**, entre deux chantiers. L'interface doit être mobile d'abord, rapide sur un réseau faible, avec des rappels par **SMS**.
- **Organisation interne :** agents publics ou associatifs, sur poste fixe, souvent derrière le réseau de l'administration. Ils ont besoin de tableaux, d'exports et de filtres.
- **Personnes accompagnées :** niveau de lecture variable. Le texte doit suivre le **FALC** (Facile à lire et à comprendre). L'accessibilité **RGAA 4.1** est obligatoire pour un service lié au public.
- **Accès aux établissements :** chaque artisan qui entre en détention doit être habilité par l'établissement. Pièce d'identité, casier judiciaire et assurance sont à vérifier et à renouveler.

### 2.4 Cloisonnement

- **Par rôle :** un artisan ne voit que ses filleuls, une personne que son dossier.
- **Par établissement :** une organisation interne ne voit que les parcours de ses établissements.
- **Administration :** elle voit des **données agrégées** (statistiques, rapports), et le détail seulement si une action l'exige (litige, validation).

---

## 3. Architecture recommandée

### 3.1 Vue d'ensemble

```mermaid
flowchart LR
  subgraph Clients
    W[Application web React<br/>PWA, mobile d'abord]
    PDF[Livret imprimable<br/>PDF généré]
    NED[Tablette en cellule<br/>NED, à terme]
  end
  subgraph Hébergement France / SecNumCloud
    GW[Reverse proxy + WAF]
    API[API NestJS<br/>TypeScript]
    JOBS[Workers<br/>files d'attente]
    DB[(PostgreSQL<br/>RLS + chiffrement)]
    S3[(Stockage objet<br/>documents chiffrés)]
    LOG[(Journal d'accès<br/>append-only)]
  end
  subgraph Services externes
    PC[ProConnect<br/>agents publics]
    FC[FranceConnect<br/>personnes après la sortie]
    SMS[SMS / e-mail<br/>prestataire FR]
    FT[API France Travail]
  end
  W --> GW --> API
  NED -.-> GW
  API --> DB
  API --> S3
  API --> LOG
  API --> JOBS
  JOBS --> SMS
  JOBS --> PDF
  JOBS --> FT
  API --> PC
  API --> FC
```

### 3.2 Choix par couche

| Couche | Recommandation | Pourquoi |
|---|---|---|
| Front | **React + TypeScript + Vite**, en **PWA** | Reprend le POC ; installable sur téléphone, mise en cache, saisie hors ligne du carnet |
| Routage et données côté client | React Router, TanStack Query | Routes propres, cache et resynchronisation après une coupure réseau |
| API | **NestJS** (Node.js, TypeScript) en REST + OpenAPI | Même langage que le front, modules par domaine, guards pour les rôles, validation des entrées |
| Base de données | **PostgreSQL 16** avec **Row Level Security** | Cloisonnement par établissement et par rôle appliqué dans la base elle-même, pas seulement dans le code |
| ORM et migrations | Prisma ou Drizzle | Schéma typé, migrations versionnées |
| Fichiers | Stockage objet compatible S3, chiffré, avec URL signées à durée courte | Documents des artisans (identité, casier, assurance), photos du portfolio |
| Tâches asynchrones | BullMQ (Redis) ou pg-boss | Rappels SMS, génération des PDF, purges RGPD, exports |
| Authentification | **ProConnect** pour l'organisation interne, **lien magique ou code par SMS** pour les artisans, **FranceConnect** pour les personnes après la sortie | Pas de mot de passe à gérer pour des publics peu à l'aise ; identités publiques vérifiées |
| Autorisations | RBAC (rôle) + ABAC (établissement, lien de parrainage, consentement) | « Un artisan lit le carnet de X seulement si X est son filleul **et** a consenti au partage » |
| Notifications | Prestataire SMS et e-mail hébergé en France | Rappels de séance, propositions de dates, alertes |
| Observabilité | Logs structurés sans données personnelles, Sentry auto-hébergé, métriques | Diagnostiquer sans exposer de données |
| Hébergement | Scaleway, OVHcloud ou Outscale (offre SecNumCloud) ; conteneurs | Souveraineté, exigences possibles du ministère |
| CI/CD | GitHub Actions : lint, tests, build, scan de dépendances, déploiement sur staging puis production | Continuité avec le POC |

### 3.3 Découpage en modules

| Module | Ce qu'il couvre |
|---|---|
| `auth` | Connexions, sessions, rôles |
| `etablissements` | Établissements, salles, créneaux, matériel, consignes |
| `artisans` | Profil, documents, intégration, charte, validation par l'administration, heures d'intervention |
| `parcours` | Demande de mentorat, mise en relation, stades, alertes |
| `seances` | Proposition, acceptation, annulation, présence |
| `carnet` | Observations, compétences, validations, attestations |
| `personnes` | Consentements, portfolio, relais à la sortie |
| `messagerie` | Conversations et messages, toujours rattachés à un parcours |
| `administration` | Back-office, litiges, statistiques, rapports |
| `conformite` | Journal d'accès, exports RGPD, purges |

### 3.4 Sécurité

- **Chiffrement :** TLS partout. Chiffrement au repos de la base et des fichiers.
- **Champs sensibles :** chiffrés au niveau applicatif (motivation, notes du carnet).
- **Journal d'accès :** table en ajout seul. Le rôle applicatif n'a pas le droit `UPDATE`/`DELETE`.
- **Sessions :** courtes, avec ré-authentification pour les actions sensibles (export, relais).
- **Audits :** test d'intrusion avant mise en production. Homologation de sécurité (RGS) si le service est porté par l'administration.

---

## 4. Schéma de base de données

Le schéma reprend les entités du démonstrateur (`src/data.js`) et les normalise. Les données pénales n'y figurent volontairement pas.

```mermaid
erDiagram
  ETABLISSEMENT ||--o{ SALLE : contient
  ETABLISSEMENT ||--o{ MEMBRE_ORGANISATION : emploie
  ETABLISSEMENT ||--o{ PARCOURS : accueille
  UTILISATEUR ||--o| MEMBRE_ORGANISATION : "est"
  UTILISATEUR ||--o| ARTISAN : "est"
  UTILISATEUR ||--o| PERSONNE : "est (après la sortie)"
  ARTISAN ||--o{ ARTISAN_DOCUMENT : fournit
  ARTISAN ||--o{ DISPONIBILITE : declare
  ARTISAN ||--o{ ETAPE_INTEGRATION : suit
  ARTISAN ||--o{ HEURE_INTERVENTION : declare
  METIER ||--o{ ARTISAN : exerce
  METIER ||--o{ COMPETENCE : regroupe
  METIER ||--o{ PARCOURS : vise
  PERSONNE ||--o{ PARCOURS : suit
  PERSONNE ||--o{ CONSENTEMENT : donne
  PERSONNE ||--o{ PORTFOLIO_ITEM : publie
  MEMBRE_ORGANISATION ||--o{ PARCOURS : "référent de"
  PARCOURS ||--o{ MISE_EN_RELATION : propose
  ARTISAN ||--o{ MISE_EN_RELATION : "répond à"
  PARCOURS ||--o{ SEANCE : planifie
  SALLE ||--o{ SEANCE : accueille
  SEANCE ||--o| OBSERVATION : "donne lieu à"
  OBSERVATION ||--o{ OBSERVATION_COMPETENCE : note
  COMPETENCE ||--o{ OBSERVATION_COMPETENCE : "est notée"
  PARCOURS ||--o{ VALIDATION_COMPETENCE : obtient
  COMPETENCE ||--o{ VALIDATION_COMPETENCE : "est validée"
  PARCOURS ||--o{ ATTESTATION : produit
  PARCOURS ||--o{ ALERTE : declenche
  PARCOURS ||--o| RELAIS : "se termine par"
  PARCOURS ||--o{ CONVERSATION : "rattache"
  CONVERSATION ||--o{ MESSAGE : contient
  UTILISATEUR ||--o{ MESSAGE : ecrit
  UTILISATEUR ||--o{ JOURNAL_ACCES : "auteur de"
  LITIGE }o--|| ARTISAN : concerne
  LITIGE }o--|| ETABLISSEMENT : concerne

  UTILISATEUR {
    uuid id PK
    text role "artisan | organisation | personne | admin"
    text email
    text telephone
    text fournisseur_identite "proconnect | franceconnect | lien_magique"
    timestamptz cree_le
  }
  ETABLISSEMENT {
    uuid id PK
    text nom
    text type "CD | MA | CP | milieu ouvert"
    text ville
  }
  MEMBRE_ORGANISATION {
    uuid id PK
    uuid utilisateur_id FK
    uuid etablissement_id FK
    boolean administrateur "accès à la section Administration"
  }
  ARTISAN {
    uuid id PK
    uuid utilisateur_id FK
    uuid metier_id FK
    text nom
    text ville
    int rayon_km
    int filleuls_max
    text statut "en attente | validé | suspendu"
    date valide_le
    date charte_signee_le
  }
  ARTISAN_DOCUMENT {
    uuid id PK
    uuid artisan_id FK
    text type "identité | casier | assurance | habilitation"
    text cle_stockage "objet chiffré"
    date expire_le
    text statut "à vérifier | conforme | refusé"
  }
  DISPONIBILITE {
    uuid id PK
    uuid artisan_id FK
    text jour
    text creneau "matin | après-midi"
    text lieu "détention | atelier de l'artisan"
  }
  PERSONNE {
    uuid id PK
    uuid utilisateur_id FK "nul pendant la détention"
    text prenom
    text nom
  }
  PARCOURS {
    uuid id PK
    uuid personne_id FK
    uuid etablissement_id FK
    uuid referent_id FK
    uuid metier_id FK
    uuid artisan_id FK "parrain retenu"
    text motivation "chiffré"
    date sortie_prevue
    text stade "demande | mise en relation | en cours | sortie prochaine | relais | terminé"
    timestamptz cree_le
  }
  MISE_EN_RELATION {
    uuid id PK
    uuid parcours_id FK
    uuid artisan_id FK
    text statut "proposée | acceptée | refusée | expirée"
    timestamptz repondu_le
  }
  SEANCE {
    uuid id PK
    uuid parcours_id FK
    uuid salle_id FK
    timestamptz debut
    numeric duree_h
    text statut "proposée | confirmée | réalisée | annulée"
    text annulee_par
    text motif_annulation
  }
  OBSERVATION {
    uuid id PK
    uuid seance_id FK
    text attitude
    text note "chiffré"
    timestamptz saisie_le
  }
  COMPETENCE {
    uuid id PK
    uuid metier_id FK
    text libelle
  }
  VALIDATION_COMPETENCE {
    uuid id PK
    uuid parcours_id FK
    uuid competence_id FK
    uuid valide_par FK
    date valide_le
  }
  CONSENTEMENT {
    uuid id PK
    uuid personne_id FK
    text objet "carnet | relais | portfolio | étude"
    boolean accorde
    timestamptz date
    text recueilli_par
  }
  ATTESTATION {
    uuid id PK
    uuid parcours_id FK
    text type "parcours | compétences"
    text cle_stockage
    date emise_le
  }
  PORTFOLIO_ITEM {
    uuid id PK
    uuid personne_id FK
    text titre
    text description
    boolean public
  }
  RELAIS {
    uuid id PK
    uuid parcours_id FK
    text destinataire "SPIP milieu ouvert | France Travail | mission locale"
    date transmis_le
    uuid consentement_id FK
  }
  ALERTE {
    uuid id PK
    uuid parcours_id FK
    text type "transfert | libération anticipée | séance annulée | sans nouvelles"
    boolean traitee
  }
  CONVERSATION {
    uuid id PK
    uuid parcours_id FK
  }
  MESSAGE {
    uuid id PK
    uuid conversation_id FK
    uuid auteur_id FK
    text contenu "chiffré"
    timestamptz envoye_le
  }
  HEURE_INTERVENTION {
    uuid id PK
    uuid artisan_id FK
    uuid seance_id FK
    numeric duree_h
    text statut "en attente | validée | contestée"
  }
  LITIGE {
    uuid id PK
    uuid artisan_id FK
    uuid etablissement_id FK
    text sujet
    text statut "ouvert | en cours | clôturé"
  }
  JOURNAL_ACCES {
    bigint id PK
    uuid auteur_id FK
    text action "consultation | export | transmission | consentement"
    text objet_type
    uuid objet_id
    timestamptz date
  }
```

### Règles clés portées par la base

- **RLS sur `parcours` et ses tables filles :** visibles seulement si l'utilisateur est membre de l'établissement du parcours, en est le parrain, ou en est la personne.
- **Carnet (`observation`) :** l'artisan le lit seulement si un `consentement` de type `carnet` est accordé.
- **Transmission :** un `relais` exige une référence vers un `consentement` de type `relais` accordé.
- **Journal :** `journal_acces` est alimenté par l'API à chaque lecture de dossier, et jamais modifié.
- **Purge :** les comptes `personne` sans activité et les parcours terminés sont anonymisés selon la durée de conservation.

---

## 5. Feuille de route suggérée

1. **Pilote (un établissement, cinq artisans)**
   - API, base PostgreSQL, authentification des artisans par SMS, livret PDF.
   - Pas encore de tablette en cellule.
2. **Extension**
   - ProConnect pour l'organisation interne, Administration complète, statistiques.
   - Relais vers France Travail.
3. **Généralisation**
   - Plusieurs établissements, intégration NED, FranceConnect pour les personnes après la sortie.
   - Audit de sécurité et homologation.
