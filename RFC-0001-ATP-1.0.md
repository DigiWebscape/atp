# RFC 0001: Agent Transaction Protocol (ATP/1.0)

- **Document Identifier:** RFC-0001-ATP-1.0
- **Status:** Standard Track / Open Machine Protocol
- **Version:** 1.0.0
- **Author:** Hitender Sharma (Founder & Chief Architect, DigiWebscape)
- **Working Group:** DigiWebscape Agentic Commerce & Protocol Architecture
- **Date:** 2026-11-19
- **License:** Apache License 2.0 (Specification & Schemas) / CC-BY 4.0 (Text)
- **Copyright:** Copyright © 2026 DigiWebscape. All rights reserved.

---

## 1. Abstract

The **Agent Transaction Protocol (ATP/1.0)** is an open, vendor-neutral, machine-readable protocol standard designed for autonomous artificial intelligence agents, large language model (LLM) shopping assistants, and autonomous conversational systems. ATP/1.0 enables software agents to discover merchant storefronts, inspect live product inventory, negotiate guaranteed quotes, secure ephemeral reservation locks (`res_*`), and settle digital or physical orders without browser emulation, third-party cookies, or JavaScript hydration overhead.

---

## 2. Motivation & Architectural Background

Traditional online commerce architectures are designed for human sensory perception:
1. **Hydration Overhead**: Heavy client-side JavaScript frameworks (React, Vue) render products in the DOM, forcing AI crawlers to emulate full browser environments with high latency and timeout risks.
2. **Session & Cookie Barriers**: Conventional carts depend on stateful session cookies (`Set-Cookie`) and browser local storage, which autonomous agents or stateless server workers cannot reliably maintain.
3. **Price Slippage & Inventory Race Conditions**: Human shoppers manually refresh pages to verify stock; autonomous multi-agent pipelines require guaranteed pricing and inventory holds to prevent out-of-stock checkouts.

ATP/1.0 establishes an open, machine-first transactional layer directly at the network edge.

---

## 3. Protocol Discovery (`/.well-known/atp.json`)

Merchants implementing ATP/1.0 MUST expose an authoritative JSON manifest at:
```http
GET /.well-known/atp.json HTTP/1.1
Host: merchant.example.com
Accept: application/json
```

### 3.1 Manifest Properties

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `atp_version` | string | Yes | Protocol version identifier (must be `"1.0"` or `"ATP/1.0"`). |
| `name` | string | Yes | Merchant or brand name. |
| `canonical_url` | string | Yes | Canonical HTTPS URL of the merchant storefront. |
| `currency` | string | Yes | Standard 3-letter ISO 4217 currency code (e.g., `"USD"`). |
| `reservation_ttl_seconds` | integer | Yes | Duration in seconds for which inventory locks are guaranteed (60–3600s). |
| `endpoints` | object | Yes | Key-value mapping of protocol endpoints. |
| `endpoints.inventory` | string | Yes | URL for real-time SKU inventory lookups. |
| `endpoints.reserve` | string | Yes | URL for requesting ephemeral reservation locks. |
| `compliance` | object | No | Machine compliance declarations (`zero_cookie_checkout`, `rfc_9309_crawler_friendly`). |

---

## 4. Endpoints & Transaction Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Agent as Autonomous AI Agent
    participant Edge as ATP Edge Gateway
    participant Store as Merchant Core Engine

    Agent->>Edge: GET /.well-known/atp.json
    Edge-->>Agent: ATP Manifest & Endpoints
    Agent->>Edge: GET /catalog/inventory?sku=...
    Edge-->>Agent: Real-time Stock, Price & Variants
    Agent->>Edge: POST /orders/reserve (Items, Email)
    Edge->>Store: Lock Inventory (TTL: 600s)
    Store-->>Edge: Reservation res_12345 Created
    Edge-->>Agent: Signed Reservation & Checkout URL
    Agent->>Edge: POST /orders/:id/complete (Token)
    Edge->>Store: Settle Order & Deliver Fulfillment
    Store-->>Edge: Order Confirmed
    Edge-->>Agent: Settlement & License Key
```

### 4.1 Real-Time Catalog Query (`GET /catalog/inventory`)
Queries SKU availability, variant options, pricing in cents, and subscription intervals:
* **Query Parameters**: `sku`, `limit`, `category`.
* **Response**: Returns array of `AtpCatalogItem` objects with boolean `in_stock` and integer `available_quantity`.

### 4.2 Ephemeral Reservation Lock (`POST /orders/reserve`)
Locks specified inventory quantities to guarantee availability and price:
* **Request Payload**:
  ```json
  {
    "customer_email": "buyer@example.com",
    "items": [
      { "sku": "DIGI-PRO-01", "quantity": 1 }
    ]
  }
  ```
* **Response**: Returns reservation object prefixed with `res_` and countdown `ttl_remaining_seconds` (typically 600s).
* **Guarantees**: While the reservation is active (`status: "active"`), price is frozen and stock cannot be claimed by competing processes.

### 4.3 Order Settlement Handshake (`POST /orders/:id/complete`)
Completes order settlement via authorized billing token or payment redirect:
* **Response**: Succeeded order object, license key (`DW-KEY-...`) for digital deliverables, and subscription identifier if recurring.

### 4.4 Cancellation & Hold Release (`POST /orders/:id/cancel`)
Releases the inventory hold immediately if an agent decides not to complete checkout. If an agent times out without canceling, the merchant's background pruner automatically releases the lock when `Date.now() >= expires_at`.

---

## 5. Machine Webhook Taxonomy

ATP/1.0 defines standardized outbound events dispatched with timing-safe HMAC-SHA256 signatures:
* `atp.order.created`: New order initialized.
* `atp.order.reserved`: Inventory reservation successfully locked.
* `atp.order.completed`: Payment confirmed and order settled.
* `atp.order.cancelled`: Hold released or order refunded.
* `atp.subscription.created`: Recurring membership activated.
* `atp.subscription.cancelled`: Recurring membership terminated.
* `atp.subscription.renewed`: Recurring membership renewed.

---

## 6. Privacy & Zero-Cookie Architecture

All discovery and reservation endpoints under ATP/1.0 MUST:
1. **Zero Stateful Tracking Cookies**: Responses MUST NOT issue persistent tracking cookies (`Set-Cookie`).
2. **RFC 9309 Crawler Politeness**: Endpoints must respect standard crawler directives (`User-agent: *`, `Allow: /`).
3. **Idempotency**: Settlement endpoints MUST accept an `Idempotency-Key` header to prevent double charges during transient network timeouts.

---

## 7. Compliance Linter & Tooling

To ensure conformance with the ATP/1.0 specification, merchants and developers may run the official validator:
```bash
npx @digiwebscape/atp https://yourdomain.com/.well-known/atp.json
```
The validator audits schema correctness, endpoint availability, zero-cookie compliance, and reservation TTL boundaries.
