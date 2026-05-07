 # Walkthrough : Révision du Code Source

Ce guide rassemble toutes les explications détaillées du code de l'application `production-service`. L'objectif est de structurer la compréhension de votre architecture logicielle pour la préparation à votre soutenance.

---

## 1. Configurations Globales (`src/main/java/com/pfe/production/config`)

Ce dossier contient les beans essentiels Spring Boot qui dictent le comportement global de votre microservice en matière de sécurité et de communication réseau.

### `SecurityConfig.java` : Le "Videur" du Microservice (Pourquoi et Comment ?)

**Le Problème (Pourquoi on l'a fait) :** Dans une architecture Microservices, le réseau interne est considéré comme dangereux. Si un attaquant trouvait l'URL interne de votre `production-service`, il pourrait altérer la base de production. Ce script agit comme un "videur" à l'entrée du service : il inspecte chaque requête HTTP entrante et exige une preuve d'identité irréfutable (un jeton JWT délivré par Keycloak). Sans ce jeton, la requête est rejetée avec une erreur *401 Unauthorized*.

**Explication du Cœur de la Sécurité :**

```java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .csrf(AbstractHttpConfigurer::disable)
        .authorizeHttpRequests(auth -> auth...
```

> [!IMPORTANT]
> Ne confondez jamais une API Microservice avec une application Web classique. Votre API est **Stateless** (elle n'a pas de concept de "Session Connectée" ni de formulaire web natif).

- **`SecurityFilterChain filterChain(HttpSecurity http)`** : C'est la méthode "Videur" de votre microservice. L'objet `HttpSecurity` construit une chaîne de filtres que chaque requête entrante devra traverser.
- **Désactivation de CSRF (`.csrf(AbstractHttpConfigurer::disable)`)** : L'attaque CSRF (Cross-Site Request Forgery) exploite les Cookies de Session du navigateur. Sachant que votre API Rest utilise des *Tokens JWT* envoyés manuellement dans le header HTTP, cette faille n'existe pas chez vous. Il faut donc désactiver la protection CSRF pour que Spring laisse passer vos requêtes `POST`, `PUT` et `DELETE` légitimes.
- **L'Autorisation (`.authorizeHttpRequests(auth -> auth...)`)** : C'est la gestion des permissions HTTP. Elle divise votre API en deux:
   - **La Liste VIP (`.permitAll()`)** : Vous y laissez les portes grandes ouvertes pour `/actuator/**` (santé), `/swagger-ui/**` (documentation), et `/eureka/**` (indispensable pour que le service s'enregistre auprès de Discovery).
   - **Le Verrouillage Global (`.anyRequest().authenticated()`)** : Toute autre route (tout ce qui touche aux données de production) requiert absolument un profil utilisateur authentifié.
- **Le Format OAuth2 (`.oauth2ResourceServer(oauth2 -> oauth2.jwt(...))`)** : C'est ici que vous définissez le format de la "carte d'identité". L'application est déclarée comme un **Resource Server**. Elle va automatiquement récupérer l'En-tête HTTP `Authorization: Bearer <token>`, le décoder en JWT, et vérifier algorithmiquement que sa signature correspond à la clé publique de votre serveur Keycloak (récupérée magiquement via la configuration `jwk-set-uri`).

### `WebClientConfig.java` : Le Pattern de "Token Relay"

C'est un fichier d'intégration crucial. Il résout la problématique complexe suivante : *"Si le production-service souhaite faire un appel réseau vers le user-service (qui est lui aussi verrouillé par Spring Security), comment peut-il franchir ce mur blanc ?"*

> [!TIP]
> **Le Pattern "Token Relay" (Relais de Jeton)**
> C'est le nom académique de la technique implémentée dans ce fichier. Si le jury vous pose des questions sur la communication sécurisée inter-services, sortez ce terme !

**Explication détaillée du Code :**

```java
@Bean
public WebClient.Builder webClientBuilder() {
    return WebClient.builder().filter(bearerTokenFilter());
}
```
- **La Déclaration du `WebClient`** : Le `WebClient` est un composant qui permet à Spring d'envoyer lui-même des requêtes HTTP sortantes (c'est le successeur du vieux `RestTemplate`). L'astuce ici est la fonction `.filter(bearerTokenFilter())`. Elle attache "un péage" (un intercepteur) à la sortie. **Toute** requête qui passera par ce WebClient sera obligée de subir l'intercepteur.

```java
private ExchangeFilterFunction bearerTokenFilter() {
    return (request, next) -> {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof JwtAuthenticationToken jwtAuth) {
            String token = jwtAuth.getToken().getTokenValue();
            ClientRequest newRequest = ClientRequest.from(request)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .build();
            return next.exchange(newRequest);
        }
        return next.exchange(request);
    };
}
```
- **Le Filtre et la Magie (`bearerTokenFilter`)** : Voici comment ce pont réseau fonctionne de l'intérieur, ligne par ligne :
  1. `SecurityContextHolder.getAuthentication()` : Le filtre fouille dans la RAM (mémoire locale du thread) pour savoir *qui* est l'utilisateur (l'admin, un client...) à l'origine de l'action en cours d'exécution.
  2. `if (authentication instanceof JwtAuthenticationToken)` : Il vérifie si cet utilisateur a utilisé un Jeton JWT pour venir jusqu'ici.
  3. `ClientRequest.from(request).header(...)` : C'est l'étape de relais ! Il clône la requête HTTP qui s'apprête à s'envoler, et lui "scotche" machinalement l'en-tête `Authorization: Bearer <jeton>`.
  4. `next.exchange(newRequest)` : La requête modifiée s'échappe enfin du microservice, armée de sa carte d'identité. Quand elle frappera à la porte de l'autre microservice, le videur distant lira le Jeton et la laissera entrer. C'est ce qu'on appelle "relayer le contexte de sécurité".

---

## 2. Le Cœur Fonctionnel : Le dossier `domain`

Dans une architecture moderne (Domain-Driven Design), on ne range plus le code par type technique (un dossier pour tous les `controllers`, un dossier pour tous les `services`, etc.), mais par **Concepts Métiers** (un dossier `machine`, un dossier `job`, etc.).

### Focus sur le domaine `machine`

Ce domaine est un parfait exemple pour expliquer au jury comment fonctionne la gestion des données de base de l'application.

#### A. Le Modèle de Domaine Riche (`Machine.java`)
C'est la classe la plus importante du package.
> [!TIP]
> **Le Modèle Anémique vs Modèle Riche**
> Dans beaucoup d'applications, l'Entité (la classe reliée à la base de données) est juste un "sac à variables" avec des get/set (Modèle Anémique). Dans votre projet, `Machine.java` est un **Modèle Riche**. Elle contient non seulement ses données (via `@Document` de MongoDB), mais aussi **sa propre logique de calcul métier**.

Exemples dans le code de `Machine.java` :
- `public boolean isAvailableDuring(LocalDateTime start, LocalDateTime end)` : La machine sait vérifier elle-même si elle est libre.
- `public double timeCapacity(...)` : C'est ici que sont codées toutes les formules mathématiques (issues du cahier des charges - Calculs de Vitesse Mètre/Carré, Pliage, etc.) pour déterminer combien de temps prendra la machine.

#### B. L'Architecture Hybride : CRUD Synchrone + Événementiel (Axon)
C'est une spécificité architecturale cruciale de votre projet :
1. **Le CRUD Classique (Le cas de `Machine`)** : Pour gérer les machines (créer, modifier), l'application utilise une architecture synchrone standard : `MachineController` reçoit la requête HTTP -> `MachineService` effectue les validations -> `MachineRepository` enregistre dans la base de données MongoDB. Il n'y a **pas de commandes CQRS Axon** ici, car la gestion des machines est un processus d'administration simple.
2. **L'Event-Driven / Axon (Le cas de `Job` ou `Form`)** : Contrairement aux machines, lorsqu'un Ordre de Travail (`Job`) est créé, le service (`JobService`) va sauvegarder l'objet dans MongoDB, **Puis** il va utiliser le `EventGateway` d'Axon Framework pour diffuser un événement (`JobCreatedEvent`) dans toute l'entreprise. Ainsi, l'application est **hybride** : elle utilise MongoDB pour le stockage d'état, et **Axon comme Event Bus** pour la communication asynchrone (architecture réactive).

#### C. `PromiseDateCalculator.java` : Le calcul intelligent des délais
**Le Problème :** Comment promettre une date de livraison fiable à un client quand le temps de production dépend de la complexité du produit (qualité, bordure) et des contraintes de l'usine (week-ends, jours fériés) ?

**La Solution :** Ce service implémente un algorithme de simulation temporelle. Il ne se contente pas d'ajouter des jours calendaires, il "marche" dans le futur jour après jour :
1. Il identifie le nombre de **jours ouvrés** nécessaires selon la qualité du tapis (ex: 7 jours pour du "Patio").
2. Il vérifie pour chaque jour s'il s'agit d'un jour de travail réel (en consultant l'emploi du temps de la machine).
3. Il saute les jours fériés et les maintenances pour aboutir à une date de disponibilité réelle et honnête.

#### D. L'Audit et la Traçabilité (`domain/audit`)
**Le Problème :** Dans un système de production industriel, il est crucial de savoir "Qui a fait quoi, et quand ?". Si une machine a été re-planifiée ou si un ordre a été modifié, il faut pouvoir retracer l'historique complet de cette décision en cas d'erreur ou pour le suivi de qualité.

**La Solution (`AuditLog.java`) :** Ce package agit comme la "boîte noire" (ou "journal des événements") de votre application.
- **Historique des modifications :** L'objet `AuditLog` est très précis. Grâce à sa structure `FieldChange`, il ne se contente pas de dire qu'un objet a changé, il capture la valeur **"Avant"** et la valeur **"Après"**. Par exemple, il enregistre : "Le statut est passé de *PLANNED* à *IN_PROGRESS*".
- **Responsabilité (Accountability) :** Chaque action est horodatée (`timestamp`), associée à l'utilisateur qui l'a déclenchée (`user`) et au type d'opération effectuée (`action` comme `START_JOB` ou `COMPLETE_STEP`).
- **Stockage Indépendant :** Ces logs sont sauvegardés dans une collection MongoDB à part (`production_audit_logs`). Cela permet de consulter l'historique rapidement sans alourdir la lecture des données métiers principales au quotidien.

---

## 3. Intégrations Externes (`src/main/java/com/pfe/production/shared`)

### `IntexApiClient.java` : Le Pont vers l'ERP de l'Usine

**Le Rôle :** Votre application doit interagir avec le système de gestion de l'usine (**INTEX**) qui est la source de vérité pour les stocks de rouleaux et les commandes client.

- **Vérification de Stock** : Interroger INTEX pour savoir si la matière première nécessaire est disponible avant de planifier.
- **Synchronisation des Commandes** : Récupérer les détails techniques des commandes directement depuis la source.

### `metaboard` : L'Intelligence du Placement (Nesting)

**Le Problème :** Comment optimiser la découpe des tapis pour éviter le gaspillage de matière ? C'est le rôle du logiciel externe **Metaboard**.

- **`MetaboardSyncService.java`** : Ce service est un automate qui communique par **FTP** avec le serveur Metaboard. Il envoie les demandes de placement et récupère les fichiers XML de résultat.
- **`MetaboardXmlParser.java`** : Un traducteur technique qui lit les fichiers XML de Metaboard pour mettre à jour automatiquement le planning de production dans votre base de données.

### `orderservice` & `configservice` : La Communication Inter-Services

Dans une architecture microservices, chaque service a sa spécialité. Le `production-service` interroge ses voisins pour obtenir les données dont il a besoin :
- **`OrderServiceClient.java`** : Appelle le microservice de gestion des commandes pour récupérer l'état des ventes.
- **`ConfigurationServiceClient.java`** : Récupère les propriétés techniques (densité d'un tapis, type de bordure) nécessaires aux calculs du `PromiseDateCalculator`.

### `aws` & `printcloud` : Services Cloud et Impression

- **AWS (S3/SQS)** : Gère le stockage des images (**S3**) et les files d'attente de messages (**SQS**) pour les traitements asynchrones.
- **`PrintCloudApiClient.java`** : Permet d'envoyer des ordres d'impression vers le cloud (étiquettes, fiches suiveuses) pour que les imprimantes de l'usine reçoivent les documents automatiquement.

---

## 4. Socle Technique et Robustesse (`shared/config` & `shared/exception`)

Ce package contient la "mécanique interne" qui garantit la stabilité du système.

- **`GlobalExceptionHandler.java` (La gestion des erreurs)** : Centralise toutes les exceptions de l'application. Si une erreur survient, elle est capturée ici pour renvoyer un message JSON propre au frontend au lieu d'une page d'erreur technique illisible.
- **`SequenceGeneratorService.java` (IDs auto-incrémentés)** : MongoDB ne gère pas nativement les IDs auto-incrémentés (1, 2, 3...). Ce service simule ce comportement pour générer des numéros d'ordres lisibles par les humains.
- **`AxonConfig.java` (CQRS)** : Configure la sérialisation des événements pour Axon Framework.
- **`SyncScheduler.java`** : Le métronome qui déclenche les synchronisations automatiques avec Metaboard et Intex.

---

## 5. Modélisation et Métier Partagé (`shared/valueobject` & `shared/workflow`)

### A. Les Value Objects : La garantie de l'intégrité
Dans le dossier `valueobject`, on trouve des types de données intelligents qui ne sont pas de simples chaînes de caractères :
- **`DateTimeRange.java`** : Gère une période (Début/Fin) et sait calculer sa propre durée ou vérifier des chevauchements.
- **`Dimension.java`** : Représente une taille (Largeur/Longueur) et encapsule les calculs de surface.
- **`Quantity.java`** : Empêche d'avoir des quantités négatives ou incohérentes.

### B. Le Moteur de Workflow
- **`WorkflowEngine.java`** : Ce composant orchestre le passage d'un produit à travers les différentes étapes de l'usine (Impression -> Découpe -> Finition). Il définit les règles de transition : "On ne peut pas couper un tapis qui n'a pas été imprimé".

### C. Le Registre des Événements (`shared/events`)
Contient tous les messages (Events) que l'application peut diffuser. Chaque fichier (ex: `JobCreatedEvent`) est un témoin d'une action passée, permettant aux autres parties du système de réagir (architecture réactive).

---

## 6. Meeting Preparation (Client & Team)

This section provides a guide to prepare for meetings with supervisors, the development team, and the client, specifically regarding the Production Planning business logic.

### A. Internship Presentation (The Pitch)

Use this template to introduce yourself and your role in the project:

> "Good morning/afternoon everyone. I am [Your Name], Computer Science Engineering Intern responsible for the technical evolution of the Production Planning platform.
>
> My primary objective is to enhance the system's scalability and maintainability by implementing a robust microservices architecture using Spring Boot and Domain-Driven Design (DDD). This approach ensures our technical implementation directly reflects the complex operational requirements of the production facility.
>
> To date, I have focused on several key strategic areas:
> * **Architectural Refinement**: Re-engineering the backend into modular domains to improve agility and reduce technical debt.
> * **Data Integrity & Synchronization**: Standardizing the lifecycle management of production forms and versions, ensuring zero-latency synchronization between the operational frontend and the backend services.
> * **Quality Assurance Framework**: Implementing a comprehensive suite of unit and integration tests to secure the business logic and facilitate safe, rapid deployments."

> [!NOTE]
> **Version Française du Pitch :**
> "Bonjour à tous. Je suis [Votre Nom], stagiaire ingénieur en informatique, en charge de l'évolution technique de la plateforme de planification de la production.
>
> Mon objectif principal est d'améliorer la scalabilité et la maintenabilité du système en mettant en œuvre une architecture microservices robuste via Spring Boot et le Domain-Driven Design (DDD). Cette approche garantit que notre implémentation technique reflète directement les exigences opérationnelles complexes de l'usine.
>
> À ce jour, je me suis concentré sur plusieurs axes stratégiques :
> * **Raffinement Architectural** : Réingénierie du backend en domaines modulaires pour améliorer l'agilité et réduire la dette technique.
> * **Intégrité des Données et Synchronisation** : Standardisation de la gestion du cycle de vie des formulaires de production et de leurs versions, assurant une synchronisation sans latence entre le frontend opérationnel et les services backend.
> * **Cadre d'Assurance Qualité** : Implémentation d'une suite complète de tests unitaires et d'intégration pour sécuriser la logique métier et faciliter des déploiements rapides et sûrs."



### B. Understanding the Business Logic (Questions to Ask)

To better understand how the tool is used by production operators or planners in the real world, here are strategic questions you can ask during the meeting:

* **Regarding the Planning Process:**
  * *"What are the primary criteria when a planner assigns a Job to a Machine? Is it the Due Date, the Machine's capacity, or the type of product?"*
  * *"How do you currently handle unexpected events (e.g., machine breakdowns, raw material delays) in the system?"*
* **Regarding Project Entities (`Form` vs `FormVersion`):**
  * *"In the real-world business context, what justifies creating a new version of a form (`FormVersion`)? Is it a change in the manufacturing recipe, safety standards, or something else?"*
* **Regarding Deadlines and Timing:**
  * *"How exactly is the 'Promise Date' calculated from a business perspective? Are there specific safety margins or buffers we need to integrate into the algorithm?"*
* **Regarding the User Experience:**
  * *"Which feature of the planning timeline is the most critical for your daily operations?"*

> [!TIP]
> **Version Française des Questions :**
> * **Concernant le processus de planification :**
>   * *"Quels sont les critères prioritaires lorsqu'un planificateur assigne un Job à une machine ? Est-ce la date d'échéance, la capacité de la machine ou le type de produit ?"*
>   * *"Comment gérez-vous actuellement les événements imprévus (ex : pannes machines, retards de matières premières) dans le système ?"*
> * **Concernant les entités du projet (`Form` vs `FormVersion`) :**
>   * *"Dans le contexte métier réel, qu'est-ce qui justifie la création d'une nouvelle version d'un formulaire (`FormVersion`) ? Est-ce un changement de recette de fabrication, des normes de sécurité ou autre chose ?"*
> * **Concernant les délais et le timing :**
>   * *"Comment la 'Promise Date' est-elle calculée précisément d'un point de vue métier ? Y a-t-il des marges de sécurité ou des tampons spécifiques que nous devons intégrer dans l'algorithme ?"*
> * **Concernant l'expérience utilisateur :**
>   * *"Quelle fonctionnalité de la timeline de planification est la plus critique pour vos opérations quotidiennes ?"*


Taking notes on their specific business terminology during the meeting will greatly help in naming variables and structuring your code accurately later on.

### C. Current Technical State of the Project

To refresh your memory on the technical stack and architecture we have been working with, here is a summary of the current project state:

* **Backend:** You are using a microservices architecture based on Spring Boot, which includes `production-service`, `api-gateway`, and `discovery-service`.
* **Frontend:** A modern user interface built with Next.js (`storefront`) featuring a dynamic and interactive planning view.
* **Data Layer:** Data integration is handled via XML parsing (Metaboard) with data persistence managed by a combination of NoSQL (MongoDB) and SQL (PostgreSQL) databases.
* **Infrastructure:** The project leverages AWS services (S3 for image/file storage, SQS for asynchronous messaging) and Docker for containerized deployment.

> [!IMPORTANT]
> **Version Française de l'État Technique :**
> * **Backend :** Architecture microservices basée sur Spring Boot, incluant `production-service`, `api-gateway` et `discovery-service`.
> * **Frontend :** Interface utilisateur moderne construite avec Next.js (`storefront`), offrant une vue de planification dynamique et interactive.
> * **Couche de Données :** L'intégration des données est gérée via le parsing XML (Metaboard), avec une persistance assurée par une combinaison de bases de données NoSQL (MongoDB) et SQL (PostgreSQL).
> * **Infrastructure :** Le projet exploite les services AWS (S3 pour le stockage d'images/fichiers, SQS pour la messagerie asynchrone) et Docker pour le déploiement conteneurisé.

