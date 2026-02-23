# Tests automatisés

Ce dépôt contient des tests pour le Backend (Node/Express).

## Prérequis

- Node.js installé (v20+ pour le backend)
- Windows PowerShell (les commandes ci-dessous sont adaptées)

## Backend (Jest + Supertest)

- Installer les dépendances:

```
cd Backend; npm install
```

- Lancer les tests:

```
npm test
```

- Mode watch:

```
npm run test:watch
```

- Couverture:

```
npm run test:coverage
```

## Où trouver les tests

- Backend: `Backend/__tests__/`
