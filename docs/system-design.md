# NOIR Café — System Design

## 1. Context DFD

```mermaid
flowchart LR
  C[Customer] -->|Menu, customization, fulfillment, address, table/seat and reservation| WEB[NOIR Café Web App]
  WEB -->|Validated order and reservation requests| API[Cloudflare Worker API]
  API <--> D1[(Cloudflare D1)]
  API -->|Order and reservation notifications| TG[Optional Telegram Bot]
  API -->|Order tracking / Availability| C
  API -->|Role-filtered operational data| STAFF[Staff Workspaces]
  STAFF -->|Payment / Ticket / Reservation updates| API
  M[Manager] -->|Analytics and operational controls| STAFF
```

## 2. DFD Level 1

```mermaid
flowchart TD
  C[Customer] --> P1[1. Browse catalogue and customize]
  P1 --> D1[(D1: Menu Inventory)]
  C --> P2[2. Select table or reserve seats]
  P2 --> D2[(D1: Tables and Reservations)]
  P1 --> P3[3. Price, fulfillment and contact validation]
  P2 --> P3
  P3 --> D3[(D1: Orders and Order Items)]
  P3 --> P4[4. Simulated payment]
  P4 --> D4[(D1: Payments)]
  P3 --> P5[5. Generate customer / cashier / bar / kitchen tickets]
  P5 --> D5[(D1: Tickets and Order Events)]
  D5 --> BAR[Bar workspace]
  D5 --> KIT[Kitchen workspace]
  D5 --> CASH[Cashier workspace]
  BAR --> P6[6. Ticket completion and ETA state]
  KIT --> P6
  CASH --> P6
  P6 --> WAIT[Waiter workspace]
  WAIT --> C
  D3 --> P7[7. Customer tracking and management analytics]
  D5 --> P7
  D2 --> HOST[Host workspace]
  D3 --> ADM[Manager dashboard]
  D4 --> ADM
```

## 3. ERD

```mermaid
erDiagram
  MENU_ITEMS ||--o{ ORDER_ITEMS : appears_in
  ORDERS ||--|{ ORDER_ITEMS : contains
  ORDERS ||--o{ TICKETS : creates
  ORDERS ||--o{ PAYMENTS : receives
  ORDERS ||--o{ ORDER_EVENTS : records
  CAFE_TABLES ||--o{ RESERVATIONS : assigned_to
  CAFE_TABLES ||--o{ ORDERS : serves_at

  MENU_ITEMS {
    text id PK
    text name
    text category
    integer price
    text station
    integer prep_minutes
    integer available
  }
  CAFE_TABLES {
    text id PK
    text number
    text zone
    integer seats
    integer reservation_fee
    real x
    real y
  }
  RESERVATIONS {
    text id PK
    text number
    text table_id FK
    text reservation_date
    text start_time
    integer duration_minutes
    integer party_size
    text status
  }
  ORDERS {
    text id PK
    text client_request_id UK
    text delivery_address
    text number
    text table_id FK
    integer table_fee
    integer total
    text payment_status
    text status
    integer prep_minutes
    text estimated_ready_at
  }
  ORDER_ITEMS {
    text id PK
    text order_id FK
    text product_id FK
    integer quantity
    integer unit_price
  }
  TICKETS {
    text id PK
    text order_id FK
    text station
    text status
    integer estimated_minutes
  }
  PAYMENTS {
    text id PK
    text order_id FK
    integer amount
    text status
  }
  ORDER_EVENTS {
    text id PK
    text order_id FK
    text event_type
    text created_at
  }
```

## 4. Class / domain model

```mermaid
classDiagram
  class CustomerOrder {
    +id: string
    +number: string
    +items: OrderItem[]
    +subtotal: number
    +tableFee: number
    +total: number
    +prepMinutes: number
    +estimatedReadyAt: datetime
    +status: OrderStatus
  }
  class OrderItem {
    +productId: string
    +quantity: number
    +size: string
    +temperature: string
    +milk: string
    +extras: string[]
    +station: string
  }
  class Ticket {
    +id: string
    +station: bar|kitchen|cashier|customer
    +status: queued|in_progress|done
    +estimatedMinutes: number
  }
  class Reservation {
    +id: string
    +tableId: string
    +partySize: number
    +date: date
    +time: time
    +duration: number
    +status: ReservationStatus
  }
  class CafeTable {
    +id: string
    +zone: string
    +seats: number
    +reservationFee: number
  }
  CustomerOrder "1" *-- "1..*" OrderItem
  CustomerOrder "1" o-- "0..*" Ticket
  CafeTable "1" -- "0..*" Reservation
  CafeTable "1" -- "0..*" CustomerOrder
```

## 5. Order sequence

```mermaid
sequenceDiagram
  autonumber
  actor Customer
  participant Web as GitHub Pages
  participant API as Cloudflare Worker
  participant D1 as D1 Database
  participant Bar as Bar Workspace
  participant Kitchen as Kitchen Workspace
  participant Cashier as Cashier Workspace
  participant Waiter as Waiter Workspace
  Customer->>Web: Customize menu and choose seat
  Web->>API: POST /api/orders
  API->>D1: Validate active menu / table and calculate amount + ETA
  API->>D1: Insert order, items, tickets and events
  API-->>Web: Order number, total and prep estimate
  Customer->>Web: Confirm demo payment
  Web->>API: POST /api/payments/demo
  API->>D1: Save simulated payment
  API-->>Web: Payment result
  API-->>Bar: Bar ticket becomes visible in queue
  API-->>Kitchen: Kitchen ticket becomes visible in queue
  API-->>Cashier: Payment and cashier copy become visible
  Bar->>API: PATCH ticket queued -> in_progress -> done
  Kitchen->>API: PATCH ticket queued -> in_progress -> done
  Cashier->>API: Mark counter payment paid (when applicable)
  API->>D1: Update ticket and order status
  Waiter->>API: Mark order served
  API->>D1: Save served status
  Web-->>Customer: Tracking status and receipt
```

## 6. Activity diagram

```mermaid
flowchart TD
  A([Start]) --> B[Browse menu]
  B --> C[Customize product and cart]
  C --> D{Dine-in?}
  D -- Yes --> E[Select table and seat]
  D -- No --> F[Choose takeaway]
  E --> G[Submit order]
  F --> G
  G --> H[Worker validates and stores order]
  H --> I[Demo payment or cashier payment]
  I --> J[Create station tickets]
  J --> K[Bar and kitchen prepare items]
  K --> L{All required tickets done?}
  L -- No --> K
  L -- Yes --> M[Mark order ready]
  M --> N[Waiter / counter hand-off]
  N --> O([Finish])
```

## 7. Timing and price calculation

- Each menu record has an authoritative `prep_minutes` value.
- Workload is grouped by station. The longer station duration plus hand-off buffer drives the customer ETA.
- Ticket ETAs are stored independently for bar and kitchen.
- The client only displays estimates; employees explicitly finish their tickets.
- Product prices, add-on prices, service fee and VIP table fee are recalculated by the Worker from D1.


## 7. Demo access and resilience

- `DEMO_MODE=true` intentionally bypasses staff authorization for the public academic showcase. It must not be used with real customer/payment data.
- Browser API requests have a bounded timeout. The floorplan paints local seed tables before awaiting the network, then refreshes from D1 when available.
- When Worker requests fail due to timeout/network/CORS/5xx, the customer and workspace UI can switch to browser-local demo storage. Validation/conflict 4xx responses remain visible.
- `orders.delivery_address` stores optional takeaway delivery/pickup notes and is forwarded to the Telegram notification formatter.
- Telegram message data is HTML-escaped; copyable fields use `<code>`, narrative notes use `<blockquote>` and fee totals use `<pre>`.
