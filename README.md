# 📋 Chronos — Employee Time Tracking System

**Chronos** est une application web interne conçue pour simplifier le suivi, la gestion et l'analyse des temps de travail des employés. Elle centralise la gestion des équipes et offre une visibilité en temps réel sur la présence du personnel.

---

## 🎯 Objectif du projet

Chronos vise à optimiser la gestion du temps et de la productivité en entreprise. L'application permet aux responsables de :

- Créer des profils employés et les assigner à des équipes
- Suivre les horaires de début et fin de shift
- Visualiser les équipes actives et leurs managers
- Consulter des statistiques de présence détaillées
- Monitorer en temps réel le statut de travail des employés

---

## ✨ Fonctionnalités principales

### 👥 Gestion des employés

- Création et affichage des profils utilisateurs
- Attribution automatique à une équipe
- Suivi des horaires (clock-in / clock-out)
- Indication du statut en temps réel : **Working** / **Not Working**

### 🧑‍🤝‍🧑 Gestion des équipes

- Création et visualisation des équipes
- Assignation d'un manager par équipe
- Suivi du nombre d'employés actifs
- Statistiques de performance par équipe

### 📊 Statistiques & Présence

- Dashboard de présence en temps réel
- Métriques de performance (par équipe et par employé)
- Historique des shifts
- Actualisation manuelle via bouton "Refresh"

---

## 🛠️ Stack Technique

| Domaine | Technologies |
|---------|-------------|
| **Frontend** | React + TypeScript + TailwindCSS + shadcn/ui |
| **Backend** | Node.js / Express |
| **Base de données** | PostgreSQL |
| **Outils et Services** |  Docker / Github Actions |
| **Autres** | Context API, Fetch API, Lucide Icons |

---

## 💡 Points forts

- **Interface moderne et fluide** : Composants shadcn/ui avec Lucide icons
- **Architecture modulaire** : Séparation claire entre Users, Teams et Stats
- **Persistance des données** : LocalStorage pour réduire les appels backend
- **Actualisation flexible** : Rafraîchissement manuel ou automatique
- **Code évolutif** : Structure documentée et prête pour la production

---

## 🚀 Installation et démarrage

### Prérequis

- Node.js (v24 ou supérieur)
- PostgreSQL (v18)
- Docker & Docker Compose (recommandé)

### Installation

```bash
# Cloner le repository
git clone git@github.com:EpitechMscProPromo2027/T-DEV-700-project-MPL_1.git
cd chronos
```


---

### 🐳 Option 1 : Démarrage avec Docker (Recommandé)

La méthode la plus simple pour lancer l'application complète :

```bash
# Lancer tous les services (frontend, backend, PostgreSQL, Redis)
docker-compose up -d

# Vérifier que les conteneurs sont actifs
docker-compose ps

# Voir les logs
docker-compose logs -f

# Arrêter les services
docker-compose down

# Arrêter et nettoyer les volumes
docker-compose down -v
```

---

### 💻 Option 2 : Démarrage manuel

#### 🖥️ Lancer le backend

```bash
cd backend
npm install
npm run dev
```

Le serveur Express démarre sur **http://localhost:3000**

#### 💻 Lancer le frontend

```bash
cd frontend
npm install
npm run dev
```

Le client React sera disponible sur **http://localhost:5173**

---

## 🌐 Accès aux services

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:5173 |
| **Backend (API)** | http://localhost:3000 |
| **PostgreSQL** | localhost:5432 |
| **Nginx** | localhost:80 |

---

## 🧩 Commandes utiles

| Action | Commande |
|--------|----------|
| Lancer le frontend | `npm run dev` (dans `/frontend`) |
| Lancer le backend | `npm run dev` (dans `/backend`) |
| Lancer tous les services Docker | `docker-compose up -d` |
| Arrêter les services | `docker-compose down` |
| Nettoyer les volumes | `docker-compose down -v` |
| Voir les logs Docker | `docker-compose logs -f` |
| Reconstruire les images | `docker-compose up -d --build` |

---

<!-- ## 📁 Structure du projet

```
chronos/
├── frontend/
│   ├── src/
│   │   ├── components/     # Composants React
│   │   ├── contexts/       # Context API
│   │   ├── pages/          # Pages principales
│   │   └── utils/          # Fonctions utilitaires
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/         # Routes API
│   │   ├── controllers/    # Logique métier
│   │   ├── models/         # Modèles de données
│   │   └── middleware/     # Middlewares
│   └── package.json
└── README.md
``` -->

---

## 🔮 Prochaines évolutions

- [ ] Système d'authentification (Admin / Employé)
- [ ] Historique complet des heures travaillées
- [ ] Tableaux de bord avancés avec graphiques temps réel
- [ ] Application mobile (React Native)
- [ ] Notifications push pour les shifts
- [ ] Export des données (CSV, Excel)

---
