# Architecture de Statunox

Statunox suit une architecture client–serveur composée de deux applications déployables : une SPA Angular et une API Spring Boot. L'API reste un monolithe modulaire afin de conserver un déploiement simple, tandis que les frontières métier préparent une évolution sans imposer la complexité des microservices.

## Frontend Angular

Le frontend est organisé par fonctionnalités et par composants :

- `core/` contient les services transversaux, l'authentification, les interceptors et les modèles partagés ;
- `features/` contient les écrans regroupés par capacité métier ;
- `layout/` contient la structure de l'espace authentifié ;
- `shared/` contient les composants visuels réutilisables.

Chaque composant sépare sa logique TypeScript, son template HTML et ses styles SCSS. Les routes de fonctionnalités sont déclarées à proximité de leur domaine et les écrans sont chargés avec `loadComponent`, ce qui évite de charger toute l'application au démarrage.

## Backend Spring Boot

Chaque domaine métier utilise les sous-packages suivants :

| Couche           | Responsabilité                                       |
| ---------------- | ---------------------------------------------------- |
| `api`            | Contrôleurs HTTP, validation d'entrée et DTO exposés |
| `application`    | Cas d'utilisation et orchestration métier            |
| `domain`         | Entités, états et concepts métier                    |
| `infrastructure` | Persistance JPA, SMTP, HTTP sortant et planification |

Les packages `common`, `config` et `security` portent les préoccupations réellement transversales. Une couche API peut appeler la couche application ; l'application orchestre le domaine et les adaptateurs d'infrastructure ; l'infrastructure ne contient pas de règles métier.

Cette structure est une architecture modulaire en couches inspirée de l'architecture hexagonale. Elle ne prétend pas être une implémentation hexagonale stricte : les interfaces Spring Data restent des adaptateurs internes au monolithe.

## Règles d'évolution

1. Ajouter une fonctionnalité dans le domaine qui la possède plutôt que dans `common`.
2. Garder les contrôleurs fins et placer les cas d'utilisation dans `application`.
3. Ne pas exposer directement une entité JPA comme contrat public lorsque le domaine nécessite un DTO.
4. Placer les intégrations externes dans `infrastructure` derrière une interface lorsque plusieurs implémentations sont possibles.
5. Extraire un microservice uniquement lorsqu'un besoin de déploiement ou de montée en charge indépendant est démontré.
