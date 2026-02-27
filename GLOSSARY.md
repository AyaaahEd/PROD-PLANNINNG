# Production Planning — Glossary & Architecture

## Glossary

| Term | Meaning |
|------|---------|
| **Aggregate** | Main entity in a domain. All business rules live here (e.g., `Form`, `Job`). |
| **Command** | Request to do something: `CreateForm`, `StartJob`, etc. |
| **Event** | Record of what happened: `FormCreatedEvent`, `JobCreatedEvent`, etc. Stored in PostgreSQL via Axon. |
| **Process Manager** | Listens to events in one domain → triggers actions in another domain automatically. |
| **Projection** | Background sync that reads events and builds MongoDB documents for fast queries. |
| **Value Object** | Small immutable type: `QualityCodeRegistry`, `RollSizeClassifier`. Compared by value. |
| **Form** | Print layout from Metaboard. Contains 1+ order items positioned on it. |
| **FormVersion** | Production plan: which machine, when, expected dates. |
| **Job** | Work unit: one order item + one form version. Created automatically. |
| **JobPalette** | Batch of jobs printed together. Operators work with these. |
| **RollIn** | Raw material roll (from INTEX stock). |
| **RollsOut** | Finished printed roll off the printer. |
| **INTEX** | External inventory/production system (IPO/IKO orders). |
| **Metaboard** | External prepress/design system. Sends layouts via FTP. |
| **Order Service** | Internal order management (PCC/PYM orders). |
| **Configuration Service** | Internal API for product properties (quality, border, material). |
| **IPO** | Internal Production Order (prefix `IPO_`). Via INTEX. |
| **IKO** | Internal Customer Order (prefix `IKO_`). Via INTEX. |
| **PCC / PYM** | Customer orders from PrintCloud/PYM. Via Order Service. |
| **DAM / MAN** | DAM/Manual orders. Minimal data from Metaboard only. |
| **Quality Code** | Product type ID (0700=Velvet, 0600=Patio, 1001=Prestige Vilt, etc.) |
| **Border** | Whether the product has a sewn border. Affects workflow + delivery time. |
| **Capacity Time** | Minutes a job takes on a specific machine. |
| **Setup Time** | Machine preparation time before a job starts. |
| **Reprint** | Re-production of a defective item. Detected by `_R` suffix. |
| **Promise Date** | Estimated delivery date = quality working days from planned date. |
| **Soft Delete** | Set `deleted=true` instead of removing from DB. |

---

## Entity Relationship Diagram

```
                    ┌──────────────┐
                    │  OrderItem   │ (customer order line)
                    │              │
                    │ ● poNumber   │  e.g. IPO_235827
                    │ ● quality    │  e.g. 0700 (Velvet)
                    │ ● quantity   │  e.g. 5 pieces
                    └──────┬───────┘
                           │ attached to (N:M via formIds)
                           ▼
                    ┌──────────────┐
                    │    Form      │ (print layout from Metaboard)
                    │              │
                    │ ● formNumber │  e.g. 230088
                    │ ● size       │  e.g. 1.95m × 0.40m
                    │ ● repetition │  e.g. 12
                    └──────┬───────┘
                           │ has many versions
                           ▼
                    ┌──────────────┐         ┌──────────────┐
                    │ FormVersion  │────────►│   Machine    │
                    │              │ planned │              │
                    │ ● version#   │   on    │ ● Colaris    │
                    │ ● start/end  │         │ ● Cutting    │
                    │ ● steps[]    │         │ ● Sewing     │
                    └──────┬───────┘         │ ● Coating    │
                           │                 │ ● EFI        │
                           │ auto-creates    └──────────────┘
                           ▼
                    ┌──────────────┐
                    │     Job      │ (1 per OrderItem per FormVersion)
                    │              │
                    │ ● jobNumber  │
                    │ ● steps[]    │
                    └──────┬───────┘
                           │ grouped into
                           ▼
                    ┌──────────────┐        ┌──────────────┐
                    │  JobPalette  │───────►│   RollsOut   │
                    │              │produces│              │
                    │ ● palette#   │        │ ● sections[] │
                    │ ● barcode    │        └──────────────┘
                    │ ● PDF        │
                    └──────────────┘

  RollIn (raw material) ◄── synced from INTEX every 10 min
  Error ── records quality issues on any entity
```

---

## Key Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Spring Boot + MongoDB** | Read/write via CRUD repos. Simple, battle-tested. |
| **Axon Framework (additive)** | Event publishing for cross-domain reactions. Not replacing CRUD. |
| **PostgreSQL for events** | Axon event store. Durable, queryable event log. |
| **AWS SQS (Bernard pattern)** | Async command dispatch for long-running operations. |
| **Soft deletes everywhere** | Never lose data. `deleted=true` + filter on reads. |
| **Metaboard FTP → ZIP sync** | Legacy integration. Runs every 5 min via `SyncScheduler`. |

---

## Running Locally

```bash
# 1. Start infrastructure
docker-compose -f docker-compose.local.yml up -d

# 2. Load environment
# (set vars from environment/local.env in your IDE or shell)

# 3. Run the application (seeds machines on first startup)
mvn spring-boot:run

# 4. Generate test data via API
curl -X POST http://localhost:8082/api/admin/test-data/form
curl -X POST http://localhost:8082/api/admin/test-data/reprint \
  -H "Content-Type: application/json" \
  -d '{"poNumber":"IPO_123","quantity":5}'
curl -X POST http://localhost:8082/api/admin/test-data/bulk \
  -H "Content-Type: application/json" \
  -d '{"count":10}'
```
