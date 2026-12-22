# Taskly — Tableau de gestion de projet

Taskly est une petite application Kanban réalisée avec React et Vite. Elle permet
d'organiser les tâches d'un projet dans trois colonnes, de les déplacer par
glisser-déposer et de conserver le tableau dans le navigateur.

## Table des matières

- [Présentation](#présentation)
- [Architecture du projet](#architecture-du-projet)
- [Prérequis](#prérequis)
- [Installation et lancement](#installation-et-lancement)
- [Fonctionnalités](#fonctionnalités)
- [Utilisation](#utilisation)
- [Stockage des données](#stockage-des-données)
- [Commandes disponibles](#commandes-disponibles)
- [Technologies utilisées](#technologies-utilisées)

## Présentation

L'application fournit un espace de travail visuel pour suivre l'avancement d'un
projet :

- **À faire** : tâches à démarrer ;
- **En cours** : tâches actuellement traitées ;
- **Terminé** : tâches achevées.

L'interface comprend une navigation latérale, une recherche de tâches, un
formulaire d'ajout et des cartes affichant notamment une catégorie, des
participants et une échéance.

## Démonstration

![Aperçu de démonstration du tableau Taskly](./public/demo-board.svg)

![Capture d’écran de l’application Taskly](./public/demo-screenshot.png)

## Architecture du projet

![Architecture technique de Taskly](./public/architecture-taskly.svg)

Le fonctionnement s'exécute entièrement dans le navigateur : React gère
l'interface et l'état des cartes, `@dnd-kit/core` permet leur déplacement, et
`localStorage` conserve le tableau entre les visites. Vite génère les fichiers
statiques de production dans `dist/`. Cette version ne possède ni backend, ni
API distante, ni base de données centralisée.

```text
web/
├── public/                 # Ressources publiques et icônes
├── src/
│   ├── assets/             # Images et ressources importées
│   ├── App.jsx             # Tableau, cartes et interactions
│   ├── App.css             # Styles de l'interface
│   ├── index.css           # Styles globaux
│   └── main.jsx            # Point d'entrée React
├── index.html              # Document HTML principal
├── package.json            # Dépendances et commandes
└── vite.config.js          # Configuration Vite
```

Le tableau est rendu par `App.jsx`. Les colonnes et cartes sont des composants
React ; `@dnd-kit/core` gère les interactions de glisser-déposer. Les données
sont enregistrées dans le stockage local du navigateur.

## Prérequis

- Node.js (version compatible avec Vite 8)
- npm
- Un navigateur web récent

## Installation et lancement

Depuis le dossier du projet, installez les dépendances :

```bash
npm install
```

Démarrez ensuite le serveur de développement :

```bash
npm run dev
```

Vite affiche l'adresse locale à ouvrir dans le navigateur, généralement
`http://localhost:5173`.

## Fonctionnalités

- Affichage des tâches dans trois colonnes Kanban.
- Déplacement des cartes entre colonnes par glisser-déposer.
- Ajout d'une tâche à la colonne choisie.
- Suppression d'une tâche.
- Recherche des tâches par titre.
- Sauvegarde des modifications dans le navigateur.
- Mise en page adaptée aux écrans mobiles et aux ordinateurs.
- Chargement d'un tableau de démonstration lors de la première visite.
- Affichage d'un message lorsque le chargement ou la sauvegarde échoue.

## Utilisation

1. Saisissez un titre dans le champ **Ajouter une tâche dans…**.
2. Choisissez la colonne en utilisant le bouton d'ajout de cette colonne.
3. Cliquez sur **Ajouter** pour créer la tâche.
4. Faites glisser une carte vers une autre colonne pour mettre à jour son statut.
5. Utilisez l'icône de menu sur une carte pour la supprimer.
6. Saisissez un texte dans la barre de recherche pour filtrer les cartes par
   titre.

Le bouton **Filtrer**, les liens de navigation et certaines commandes de
l'interface sont visuels et ne sont pas reliés à des fonctionnalités
supplémentaires dans cette version.

## Stockage des données

Les cartes sont stockées dans `localStorage` sous la clé `teamboard-cards`.
Elles restent disponibles après un rechargement dans le même navigateur et le
même profil utilisateur. Effacer les données du site ou utiliser un autre
navigateur réinitialise ce stockage.

Le tableau de démonstration n'est utilisé qu'en l'absence de données déjà
enregistrées. Aucune base de données ni aucun service backend n'est requis.

## Commandes disponibles

| Commande | Description |
| --- | --- |
| `npm run dev` | Lance le serveur de développement Vite. |
| `npm run build` | Génère la version de production dans `dist/`. |
| `npm run preview` | Sert localement le build de production. |
| `npm run lint` | Vérifie le code avec ESLint. |

## Technologies utilisées

- [React](https://react.dev/) — interface utilisateur ;
- [Vite](https://vite.dev/) — serveur de développement et build ;
- [dnd-kit](https://dndkit.com/) — glisser-déposer ;
- [Tailwind CSS](https://tailwindcss.com/) — base CSS et utilitaires ;
- `localStorage` — persistance locale des cartes.
