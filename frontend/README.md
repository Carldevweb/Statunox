# Statunox frontend

SPA Angular 21 standalone de Statunox.

```powershell
npm ci
npm start
```

Le serveur de développement écoute sur `http://localhost:4200` et relaie les routes API vers le backend local sur le port `8080`.

Commandes utiles :

```powershell
npm test -- --watch=false
npm run build
npx playwright install chromium
npm run e2e
```

La documentation de l'architecture, de l'API et du déploiement se trouve dans le [`README.md`](../README.md) à la racine du dépôt.
