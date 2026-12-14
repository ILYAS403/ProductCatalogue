# ProdStock

## Description

**ProdStock** est une application Web Full Stack permettant de gérer un catalogue de produits et leur stock à travers une interface utilisateur intuitive.

Elle permet de consulter, rechercher, ajouter, modifier et supprimer des produits après authentification. Le stock et son statut sont affichés automatiquement selon la quantité disponible.

L'application repose sur une architecture client-serveur composée de trois éléments principaux :

- **Frontend :** application Angular.
- **Backend :** API REST développée avec Java et Spring Boot.
- **Base de données :** PostgreSQL pour le stockage persistant des données.

Le projet intègre également Docker, GitHub Actions et Microsoft Azure afin d'automatiser les processus de construction, de validation et de déploiement.

### Fonctionnalités principales

- Consultation, ajout, modification et suppression des produits.
- Recherche par nom ou identifiant, filtre par catégorie et pagination de la liste.
- Gestion des catégories, des prix, des descriptions et des quantités en stock.
- Calcul automatique du statut du stock : « En Stock », « Stock faible » ou « Épuisé ».
- Tableau de bord avec le nombre de produits et de catégories, les alertes de stock et un graphique des entrées et sorties.
- Authentification sécurisée avec JWT.
- Protection des pages et des opérations de gestion nécessitant une authentification.
- Communication entre le frontend Angular et l'API REST Spring Boot.

---

## Technologies utilisées

| Domaine | Technologies |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | Java 21, Spring Boot |
| Sécurité | Spring Security, JWT |
| Base de données | PostgreSQL |
| Conteneurisation | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Registres Docker | GitHub Container Registry (GHCR), Azure Container Registry (ACR) |
| Cloud | Microsoft Azure App Service, Azure Database for PostgreSQL |
| Outils | Maven, Git, Postman, GitHub |

---

## Architecture et choix techniques

Le projet adopte une architecture client-serveur permettant de séparer les responsabilités entre l'interface utilisateur, la logique métier et la persistance des données.

### Architecture Backend

Le backend Spring Boot suit une architecture en couches :

```text
Controller
    ↓
Service
    ↓
Repository
    ↓
PostgreSQL
```

- **Controller :** expose les endpoints REST et gère les requêtes HTTP.
- **Service :** contient la logique métier de l'application.
- **Repository :** assure l'accès aux données avec Spring Data JPA.
- **PostgreSQL :** assure le stockage des données.

### Architecture Frontend

Le frontend Angular est organisé autour de plusieurs éléments :

- Components : composants de l'interface utilisateur.
- Pages : vues principales de l'application.
- Services : communication avec l'API REST.
- Models : définition des structures de données.
- HTTP Interceptor : ajout automatique du token JWT aux requêtes HTTP nécessitant une authentification.

### Choix techniques

- **Spring Boot :** développement d'une API REST avec une architecture en couches.
- **Angular :** création d'une Single Page Application (SPA) avec des composants réutilisables.
- **PostgreSQL :** stockage relationnel et persistant des produits.
- **Spring Security et JWT :** sécurisation des endpoints et gestion de l'authentification.
- **Docker :** conteneurisation du frontend, du backend et de la base de données pour faciliter l'exécution de l'application.
- **GitHub Actions :** automatisation des tests, de la construction et du déploiement.
- **Microsoft Azure :** hébergement des applications et des services de données.

Cette organisation favorise la séparation des responsabilités, la réutilisabilité du code et la maintenabilité de l'application.

---

## Structure du projet

![Structure du projet](images/image.png)

---

## Prérequis

Avant de lancer le projet, assurez-vous de disposer des outils suivants :

- Java 21 ou supérieur.
- Node.js 22.22.x.
- npm.
- Angular CLI 22 ou supérieur.
- PostgreSQL.
- Git.

Pour utiliser la version conteneurisée, Docker et Docker Compose sont également nécessaires.

---

## Installation et configuration

### A. Cloner le projet

```bash
git clone https://github.com/ILYAS403/product-catalog.git
cd product-catalog
```

### B. Configuration de la base de données

L'application utilise une base de données PostgreSQL nommée `product_catalog`.

**1. Créer la base de données :**

```sql
CREATE DATABASE product_catalog;
```

**2. Importer le script SQL :**

```text
database/product_catalog.sql
```

**3. Configurer la connexion :**

Ouvrir le fichier :

```text
Backend/src/main/resources/application.properties
```

Configuration par défaut :

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/product_catalog
spring.datasource.username=postgres
spring.datasource.password=postgres
```

Si vos identifiants PostgreSQL sont différents, modifiez les propriétés `username` et `password` en conséquence.

**Important :** pour un environnement de production, utilisez des variables d'environnement ou des secrets sécurisés plutôt que de conserver des identifiants directement dans le fichier de configuration.

### C. Lancer le Backend

Depuis le dossier `Backend` :

Sous Windows :

```bash
.\mvnw.cmd spring-boot:run
```

Sous Linux ou macOS :

```bash
./mvnw spring-boot:run
```

L'API REST est disponible à l'adresse :

```text
http://localhost:8080
```

### D. Lancer le Frontend

Depuis le dossier `Frontend` :

Installer les dépendances :

```bash
npm install
```

Démarrer le serveur Angular :

```bash
ng serve
```

L'application est accessible à l'adresse :

```text
http://localhost:4200
```

---

## Authentification et sécurité

L'application utilise **Spring Security et JSON Web Token (JWT)** pour sécuriser les pages et les opérations de gestion des produits. Après connexion, l'utilisateur peut consulter le tableau de bord et gérer le catalogue.

L'ajout, la modification et la suppression d'un produit nécessitent un utilisateur authentifié.

### Compte de démonstration

| Champ | Valeur |
|---|---|
| Nom d'utilisateur | `admin` |
| Mot de passe | `admin123` |

Ce compte est destiné uniquement aux tests de démonstration en environnement local.

### Fonctionnement de l'authentification

1. L'utilisateur transmet ses identifiants au backend.
2. Le backend vérifie les informations d'authentification.
3. Un token JWT est généré après authentification réussie.
4. Le frontend conserve le token pour les requêtes suivantes.
5. Un HTTP Interceptor ajoute automatiquement le token aux requêtes protégées.
6. Spring Security vérifie le token avant d'autoriser l'accès aux endpoints concernés.

**Dépannage :** si un ancien token JWT présent dans le `localStorage` provoque une erreur d'authentification, supprimez-le depuis les outils de développement du navigateur, puis reconnectez-vous.

---

## API REST

L'application expose une API REST développée avec Spring Boot.

![Documentation et endpoints de l'API](images/image-1.png)

Les principales opérations disponibles concernent :

- La récupération de la liste des produits.
- La consultation des détails d'un produit.
- La recherche d'un produit par nom ou identifiant.
- L'ajout, la modification et la suppression d'un produit avec authentification.
- La récupération des indicateurs du tableau de bord et des données du graphique de stock.

---

## Aperçu de l'application

![Aperçu de l'application Product Catalog](images/image2.png)

---

## Docker et conteneurisation

Le projet utilise Docker pour conteneuriser les différents services de l'application.

Chaque partie dispose de son propre Dockerfile :

- Frontend Angular.
- Backend Spring Boot.

Docker Compose permet de faciliter le lancement local des différents services, notamment le frontend, le backend et PostgreSQL.

Cette approche garantit un environnement d'exécution plus homogène et simplifie le déploiement de l'application.

---

## CI/CD et déploiement Azure

Le projet intègre une chaîne CI/CD avec **GitHub Actions** afin d'automatiser les différentes étapes du cycle de vie de l'application.

### Pipeline CI/CD

```text
Push ou Pull Request
        |
        v
Tests Backend et Build Frontend
        |
        v
Construction des images Docker
        |
        v
Publication dans les registres
        |
        v
Déploiement sur Azure
```

### Workflows GitHub Actions

Les workflows sont disponibles dans le dossier `.github/workflows/`.

| Workflow | Description |
|---|---|
| `ci.yml` | Exécute les tests du backend, le build du frontend et vérifie la structure du projet. |
| `docker-publish.yml` | Construit et publie les images Docker dans GitHub Container Registry (GHCR), avec une gestion automatique des tags. |
| `deploy.yml` | Construit les images, les publie dans Azure Container Registry (ACR) et déploie la version de production sur Azure App Service. |
| `deploy-staging.yml` | Déploie une version de préproduction lorsqu'une Pull Request reçoit le label `stage`. |
| `spinup-destroy.yml` | Automatise la création et la suppression de l'environnement Azure de staging selon les labels associés aux Pull Requests. |
| `github-script-automation.yml` | Automatise le traitement des Issues GitHub avec des labels tels que `bug`, `needs-triage` et `needs-review`. |

### Environnements de déploiement

Le projet distingue deux environnements :

- **Staging :** environnement temporaire de préproduction permettant de tester les modifications avant leur mise en production.
- **Production :** environnement destiné aux utilisateurs, déployé automatiquement à partir de la branche `main`.

Les environnements temporaires de staging peuvent être créés et supprimés automatiquement afin de limiter l'utilisation des ressources Azure.

### Registres d'images Docker

Deux registres sont utilisés :

**GitHub Container Registry (GHCR)**

```text
ghcr.io/ilyas403/productcatalogue
```

Utilisé pour publier et versionner les images Docker du backend et du frontend.

**Azure Container Registry (ACR)**

```text
acrproductcatalogilyas.azurecr.io
```

Utilisé pour stocker les images Docker récupérées par Azure App Service lors des déploiements.

Les images peuvent être identifiées grâce à différents tags, par exemple :

```text
pr-11
main
v1.0.0
latest
```

### Infrastructure Azure

L'infrastructure de déploiement repose sur les services suivants :

- **Azure App Service :** hébergement du frontend et du backend.
- **Azure Container Registry :** stockage des images Docker.
- **Azure Database for PostgreSQL :** hébergement de la base de données.
- **Azure Resource Group :** organisation des ressources Azure.

L'authentification entre GitHub Actions et Azure utilise **OpenID Connect (OIDC)**, permettant d'éviter le stockage de mots de passe ou de clés d'accès permanentes dans les workflows.

Les informations sensibles nécessaires aux déploiements sont stockées dans les GitHub Secrets.

### Accès à la version déployée

Les applications ont été déployées sur Azure App Service :

- **Frontend :** [Accéder à l'application Angular](https://app-productcatalog-frontend-aqdnfce9a4ezfcd8.westus3-01.azurewebsites.net)
- **Backend :** [Accéder à l'API Spring Boot](https://app-productcatalog-backend-ckh0dsdyaba3deb5.westus3-01.azurewebsites.net)

> **Note :** Les liens de démonstration sont actuellement indisponibles, car l'abonnement Azure utilisé pour héberger l'application a expiré. Le déploiement a néanmoins été réalisé et configuré avec succès. Les workflows et la configuration CI/CD restent consultables directement dans le dépôt GitHub.

Pour déployer une nouvelle version en production, une modification envoyée sur la branche `main` déclenche le workflow `deploy.yml`, qui automatise la construction des images Docker, leur publication dans ACR et le déploiement sur Azure App Service.

---

## Améliorations possibles

Plusieurs évolutions peuvent être envisagées pour enrichir le projet :

- Améliorer la gestion des rôles et des permissions.
- Ajouter des tests unitaires et d'intégration pour le frontend et le backend.
- Améliorer la couverture de tests et intégrer des rapports avec JaCoCo.
- Renforcer la supervision et le monitoring de l'application.

---

## Auteur

**Ilyas Dahir Houssien**

Développeur Full-Stack Java / Angular

GitHub : [ILYAS403](https://github.com/ILYAS403)

---

## Licence

Ce projet est distribué sous licence MIT.
