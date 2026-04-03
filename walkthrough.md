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

---

## 3. Intégrations Externes (`src/main/java/com/pfe/production/shared`)

### `IntexApiClient.java` : Le Pont vers l'ERP de l'Usine

**Le Rôle :** Votre application doit interagir avec le système de gestion de l'usine (**INTEX**) qui est la source de vérité pour les stocks de rouleaux et les commandes client.

**Fonctionnalités Clés :**
- **Vérification de Stock** : Interroger INTEX pour savoir si la matière première nécessaire est disponible avant de planifier.
- **Synchronisation des Commandes** : Récupérer les détails techniques des commandes directement depuis la source.
- **Confirmation de Production** : Informer l'ERP quand un travail est terminé pour décrémenter l'inventaire.

> [!NOTE]
> Ce client technique utilise le **WebClient reactive** de Spring, ce qui permet des communications asynchrones et non-bloquantes avec les serveurs externes.
