# TP 16 : Projet React avec GraphQL et Apollo Client (`gestion-comptes`)

**Auteur :** Zakaria Laalyej (2DSI)  
**Cours :** Architecture Microservices : Conception, Déploiement et Orchestration (EMSI)

---

## 📋 Objectif
Application React permettant de consommer une API GraphQL bancaire (TP 15) à l'aide d'**Apollo Client** et stylisée avec **Tailwind CSS** :
- Visualisation des comptes bancaires (`allComptes`, `totalSolde`) et filtrage par type (`COURANT` / `EPARGNE`).
- Création d'un compte bancaire (`saveCompte`).
- Ajout de transactions (`DEPOT` / `RETRAIT`) via `addTransaction`.
- Consultation de l'historique des transactions (`allTransactions`, `compteTransactions`) et des statistiques (`transactionStats`).

---

## 🗂️ Structure du Projet

```
gestion-comptes/
├── package.json              (React 18, @apollo/client, graphql, Tailwind CSS v3, proxy -> localhost:8082)
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── index.html
└── src/
    ├── apollo/
    │   └── client.js         (Configuration ApolloClient + InMemoryCache + uri: '/graphql')
    ├── graphql/
    │   ├── queries.js        (GET_ALL_COMPTES, GET_COMPTE_BY_ID, GET_TOTAL_SOLDE, etc.)
    │   ├── mutations.js      (SAVE_COMPTE, DELETE_COMPTE, ADD_TRANSACTION)
    │   ├── types.js          (TypeCompte, TypeTransaction)
    │   └── interfaces.js     (Définitions JSDoc des types GraphQL)
    ├── components/
    │   ├── CreateCompte.js
    │   ├── CompteList.js
    │   ├── TransactionForm.js
    │   └── TransactionList.js
    ├── utils/
    │   └── formatters.js
    ├── App.js
    ├── App.css
    └── index.css
```

---

## 🚀 Lancement

1. **Démarrer d'abord le backend GraphQL (TP 15)** sur le port `8082` :
   - Ouvrez `TP15-2cours-GraphQL` et lancez `GraphQLApplication.java` (GraphiQL disponible sur `http://localhost:8082/graphiql`).
2. **Démarrer le client React (TP 16)** :
   ```bash
   cd "C:\Users\pc\IdeaProjects\TP 16-2cours-GraphQL et Apollo Client\gestion-comptes"
   npm install
   npm start
   ```
3. Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.
