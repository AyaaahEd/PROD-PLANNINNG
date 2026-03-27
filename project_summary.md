# Résumé du Projet : Production Planning Platform

## 1. Vue d'Ensemble
Le projet **Production Planning Platform** est une plateforme de commerce électronique (E-commerce) basée sur une architecture microservices. Elle est conçue pour des services de Print-on-Demand (impression à la demande). 

Le projet utilise des technologies modernes pour séparer le backend et le frontend :
- **Backend** : Développé en **Java 21** avec **Spring Boot 3** et **Spring Cloud**. Il utilise l'architecture microservices pour séparer les différents domaines métiers.
- **Frontend** : Développé avec **Next.js 14**, **React 18**, **TypeScript** et **Tailwind CSS**, géré via un monorepo (Turborepo).
- **Base de données / Messaging** : **MongoDB** pour le stockage des données et **RabbitMQ** pour la messagerie asynchrone.

## 2. Architecture Microservices
L'application backend est divisée en plusieurs services indépendants :

| Service | Rôle |
|---------|------|
| **API Gateway** | Point d'entrée unique (port `8080`). Gère le routage et les problèmes de CORS. |
| **Discovery Service** | Registre des services (Eureka sur le port `8761`). Permet aux microservices de se trouver entre eux. |
| **Config Service** | Configuration centralisée (port `8888`) pour tous les microservices. |
| **User Service** | Gestion des utilisateurs et de l'authentification (JWT). |
| **Product Service** | Catalogue de produits. |
| **Order Service** | Traitement et gestion des commandes. |
| **Production Service** | Moteur de workflow de production. Il utilise le pattern **CQRS** et l'**Event Sourcing** via le framework **Axon**. |
| **Invoice Service** | Génération automatique des factures. |

## 3. Structure du Frontend (Monorepo)
Le frontend utilise **Turborepo** pour gérer plusieurs packages dans le dossier `/packages` (comme les composants UI partagés, les configurations ESLint, Tailwind et TypeScript) et l'application principale **Storefront** (le tableau de bord client/admin).

---

## 4. Les Annotations Clés pour Révision

Dans le cadre de votre architecture Spring Boot et Axon Framework, voici les annotations fondamentales utilisées dans le code (et particulièrement dans le `production-service`) que vous devez comprendre et réviser pour votre présentation ou soutenance :

### Annotations Spring Boot (Couche Web et Injection de dépendances)
- **`@RestController`** : Indique qu'une classe est un contrôleur REST (gère les requêtes HTTP et retourne du JSON).
- **`@RequestMapping("/api/...")` / `@GetMapping` / `@PostMapping`** : Définissent les routes HTTP pour accéder au service.
- **`@Service`** : Indique qu'une classe contient la logique métier (Business Logic).
- **`@Component`** : Annotation générique pour déclarer un Bean géré par Spring (vu par exemple dans `MachineValidator.java`).
- **`@Autowired`** (ou injection par constructeur) : Permet d'injecter des dépendances (les autres beans/services).
- **`@Configuration`** : Indique qu'une classe définit des configurations et déclare des Beans (via `@Bean`).

### Annotations Spring Data MongoDB (Persistance)
Comme le projet utilise de façon prédominante MongoDB :
- **`@Document(collection = "...")`** : Équivalent de `@Entity` en JPA. Marque une classe pour être persistée dans une collection MongoDB.
- **`@Id`** : Marque le champ qui sert d'identifiant unique (clé primaire) pour le document.

### Annotations Axon Framework (CQRS & Event Sourcing)
Dans le **Production Service**, l'architecture utilise CQRS (Command Query Responsibility Segregation) :
- **`@Aggregate`** : Marque une classe comme étant un Agrégat (Aggregate Root) selon les principes du Domain-Driven Design (DDD). C'est l'entité principale qui gère son état et émet des événements (ex: une `Machine` ou un `Job`).
- **`@CommandHandler`** : Indique une méthode chargée de recevoir et valider une commande (ex: `CreateMachineCommand`). Si la commande est valide, elle applique un événement.
- **`@EventSourcingHandler`** : Indique une méthode chargée de mettre à jour l'état de l'Agrégat *après* qu'un événement s'est produit (ex: `MachineCreatedEvent`).
- **`@QueryHandler`** : Définit une méthode qui répond à une requête en lecture (Query) sans modifier l'état.

### Annotations Lombok (Génération de code)
Très communes dans les projets Spring pour réduire le code répétitif (boilerplate) :
- **`@Data`** : Génère automatiquement les getters, setters, `equals`, `hashCode` et `toString`.
- **`@Builder`** : Implémente le pattern Builder pour créer des objets complexes facilement.
- **`@NoArgsConstructor` / `@AllArgsConstructor`** : Génèrent les constructeurs correspondants.

> **Conseil pour la révision** : Soyez prêt à expliquer la différence entre un flux synchrone (une simple requête API via `@RestController`) et un flux CQRS asynchrone (une Commande envoyée au routeur Axon, traitée par un `@CommandHandler`, qui déclenche un `@EventSourcingHandler` pour modifier l'état de l'Agrégat).

### 5. Différence entre Flux Synchrone et Flux Asynchrone (CQRS avec Axon)

Pour bien défendre votre architecture lors de la soutenance, voici l'explication détaillée de cette différence fondamentale :

#### A. Le Flux Synchrone (Architecture Classique)
Dans une application traditionnelle, le flux est **direct et couplé** :
1. **La Requête** : L'utilisateur envoie une requête HTTP (ex: `POST /api/machines`).
2. **Le Contrôleur (`@RestController`)** : Il reçoit la requête et appelle directement un Service métier.
3. **Le Service (`@Service`)** : Il applique quelques validations, puis appelle un `Repository` pour enregistrer (INSERT/UPDATE) immédiatement la donnée.
4. **La Réponse** : Le serveur *bloque* et attend que la base de données ait fini son écriture avant de répondre `200 OK` (ou `201 Created`) à l'utilisateur.

**Limites** : Le client attend physiquement la fin de l'opération en base, ce qui peut causer des lenteurs en cas de pic de trafic. De plus, l'application ne stocke que le **Dernier État** (on perd tout l'historique chronologique de ce qui a mené à cet état).

#### B. Le Flux Asynchrone CQRS & Event Sourcing (Architecture Axon)
Dans ton `production-service`, la structure sépare l'écriture (Commandes) de la lecture (Requêtes) et devient **Orientée Événements** (Event-Driven) :

1. **L'Intention (La Commande)** : Au lieu d'enregistrer une ligne en base, le `@RestController` crée une "Intention métier", appelée Commande (ex: `AddMachineCommand`), et l'envoie au routeur Axon (`CommandGateway.send()`). Sans bloquer, le contrôleur peut répondre immédiatement "Demande actée" de manière **asynchrone**.
2. **L'Interception (`@CommandHandler`)** : La commande est routée vers **l'Agrégat** (l'entité métier racine, ex: `MachineAggregate`). C'est ici que sont validées les règles strictement métiers (ex: "Le nom de la machine est-il valide et unique ?").
3. **L'Officialisation (L'Événement)** : Si la validation réussit, le code **ne touche pas à ta base d'affichage locale**. Il officialise le fait historique en émettant un événement (`AggregateLifecycle.apply(new MachineAddedEvent(...))`). Cet événement est stocké de manière centralisée et immuable dans l'**Event Store** d'Axon Server.
4. **Le Changement d'État (`@EventSourcingHandler`)** : L'agrégat se met alors lui-même à jour en mémoire pour refléter cet événement (" Puisqu'une machine vient d'être ajoutée, je définis mon nom local pour les prochaines validations "). C'est l'Event Sourcing.
5. **La Base de Lecture (`@EventHandler`)** : Ailleurs dans l'application, un *Projector* écoute discrètement ce flux d'événements. Lorsqu'il entend le `MachineAddedEvent`, c'est lui qui met à jour la base de données conventionnelle de lecture. Cela permet aux requêtes UI futures d'être extrêmement rapides car aucune logique métier n'est demandée lors d'une simple lecture.

**L'argumentaire final pour le jury** :  
*"Le flux synchrone classique écrase les données du passé pour afficher le présent. En revanche, l'Event Sourcing CQRS avec Axon enregistre un historique infini de l'ensemble des comportements (Les Événements). Bien que la courbe d'apprentissage soit plus élevée, cela offre à notre plateforme de production une scalabilité redoutable, un couplage faible et un audit métier parfait, chose indispensable dans un système d'usine connecté."*
