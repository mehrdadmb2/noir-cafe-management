# طراحی سیستم NOIR Café

این سند، مدل تحلیلی و نمودارهای سطح سیستم را برای ارائه‌ی درس مهندسی نرم‌افزار ۲ ثبت می‌کند. سیستم دو حالت دارد: نسخه‌ی محلی داخل مرورگر و نسخه‌ی چنددستگاهی متصل به Cloudflare Worker و D1.

## 1. محدوده و نقش‌ها

| نقش | مسئولیت |
|---|---|
| مشتری | مشاهده منو، شخصی‌سازی، ثبت سفارش، انتخاب محل دریافت، پرداخت آزمایشی و پیگیری |
| صندوق‌دار | مشاهده سفارش، کنترل وضعیت پرداخت و نسخه صندوق، مدیریت تحویل |
| باریستا | دریافت Ticket نوشیدنی و تغییر وضعیت آماده‌سازی |
| آشپزخانه | دریافت Ticket خوراکی/دسر و تغییر وضعیت آماده‌سازی |
| مدیر | مشاهده کلی سفارش‌ها، تغییر وضعیت‌ها و کنترل ایستگاه‌ها |

## 2. DFD سطح صفر — Context Diagram

```mermaid
flowchart LR
    C[مشتری] -->|اطلاعات سفارش و پرداخت آزمایشی| S((سامانه مدیریت کافی‌شاپ نوآر))
    S -->|منو، مبلغ، رسید و وضعیت| C
    S -->|Ticket صندوق و خلاصه سفارش| CA[صندوق‌دار]
    CA -->|تأیید دریافت و وضعیت| S
    S -->|Ticket نوشیدنی| B[باریستا]
    B -->|وضعیت آماده‌سازی نوشیدنی| S
    S -->|Ticket غذا و دسر| K[آشپزخانه]
    K -->|وضعیت آماده‌سازی غذا| S
    M[مدیر] -->|درخواست گزارش و تغییر وضعیت| S
    S -->|گزارش سفارش‌ها و شاخص‌ها| M
    S <-->|ذخیره و بازیابی| D[(پایگاه داده)]
```

## 3. DFD سطح یک

```mermaid
flowchart TB
    C[مشتری]
    CA[صندوق‌دار]
    B[باریستا]
    K[آشپزخانه]
    M[مدیر]
    P1((1. مدیریت منو))
    P2((2. ثبت سفارش))
    P3((3. محاسبه مبلغ))
    P4((4. پرداخت نمایشی))
    P5((5. تفکیک و ارسال رسید))
    P6((6. گزارش و پیگیری))
    D1[(D1: Menu Items)]
    D2[(D2: Orders)]
    D3[(D3: Order Items)]
    D4[(D4: Payments)]
    D5[(D5: Tickets / Events)]
    C -->|درخواست منو| P1
    D1 --> P1
    P1 -->|منو و قیمت| C
    C -->|سبد و اطلاعات تحویل| P2
    P2 -->|شناسه محصولات| P1
    P2 --> P3
    P3 -->|مبلغ نهایی| C
    P3 -->|Order| D2
    P3 -->|Order Lines| D3
    C -->|درخواست پرداخت آزمایشی| P4
    P4 -->|نتیجه و مرجع دمو| D4
    P4 -->|تأیید/عدم تأیید| C
    D2 --> P5
    D3 --> P5
    P5 -->|نسخه صندوق| CA
    P5 -->|Ticket نوشیدنی| B
    P5 -->|Ticket غذا و دسر| K
    CA -->|وضعیت پرداخت/تحویل| P6
    B -->|وضعیت بار| P6
    K -->|وضعیت آشپزخانه| P6
    M -->|درخواست گزارش| P6
    P6 <--> D2
    P6 <--> D5
    P6 -->|وضعیت سفارش| C
    P6 -->|گزارش عملیاتی| M
```

## 4. ERD — مدل داده

```mermaid
erDiagram
    MENU_ITEMS ||--o{ ORDER_ITEMS : referenced_by
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--o{ PAYMENTS : has
    ORDERS ||--o{ TICKETS : produces
    ORDERS ||--o{ ORDER_EVENTS : records
    MENU_ITEMS {
      string id PK
      string name
      string name_en
      string category
      int price
      string station
      boolean available
    }
    ORDERS {
      string id PK
      string number UK
      string customer_name
      string phone
      string fulfillment
      string table_no
      string seat_no
      int subtotal
      int service_fee
      int total
      string payment_status
      string status
      datetime created_at
    }
    ORDER_ITEMS {
      string id PK
      string order_id FK
      string product_id FK
      int quantity
      string size
      string milk
      string temperature
      string extras_json
      int unit_price
      int line_total
      string station
    }
    PAYMENTS {
      string id PK
      string order_id FK
      string provider
      string reference
      int amount
      string status
      datetime created_at
    }
    TICKETS {
      string id PK
      string order_id FK
      string station
      string status
      string payload_json
      datetime created_at
    }
    ORDER_EVENTS {
      string id PK
      string order_id FK
      string actor
      string event_type
      string message
      datetime created_at
    }
```

## 5. Activity Diagram — سناریوی ثبت و آماده‌سازی سفارش

```mermaid
flowchart TD
    A([شروع]) --> B[نمایش منو]
    B --> C[انتخاب محصول و شخصی‌سازی]
    C --> D[افزودن به سبد]
    D --> E{سبد کامل است؟}
    E -- خیر --> B
    E -- بله --> F[ثبت نام و تماس]
    F --> G{سرو داخل کافه؟}
    G -- بله --> H[ثبت میز و صندلی]
    G -- خیر --> I[ثبت بیرون‌بر]
    H --> J[محاسبه مبلغ سمت سرور]
    I --> J
    J --> K{روش پرداخت}
    K -- آنلاین نمایشی --> L[شبیه‌سازی تراکنش]
    L --> M{موفق؟}
    M -- خیر --> N[ثبت نتیجه ناموفق و امکان تلاش مجدد]
    N --> L
    M -- بله --> O[ثبت پرداخت و شماره مرجع دمو]
    K -- صندوق --> P[ثبت پرداخت در محل]
    O --> Q[ایجاد رسیدهای مشتری، صندوق و ایستگاه‌ها]
    P --> Q
    Q --> R[آماده‌سازی توسط بار و آشپزخانه]
    R --> S{همه Ticketهای کاری تکمیل شدند؟}
    S -- خیر --> R
    S -- بله --> T[وضعیت آماده تحویل]
    T --> U[تحویل به مشتری]
    U --> V([پایان])
```

## 6. Class Diagram — کلاس‌های مفهومی

```mermaid
classDiagram
    class MenuItem {
      +string id
      +string name
      +int price
      +string category
      +string station
      +isAvailable() bool
    }
    class Cart {
      +CartItem[] items
      +addItem(item, options)
      +removeItem(key)
      +changeQuantity(key, delta)
      +getSubtotal() int
      +getTotal() int
    }
    class CartItem {
      +string productId
      +int quantity
      +string size
      +string milk
      +string temperature
      +int unitPrice
      +getLineTotal() int
    }
    class Order {
      +string id
      +string number
      +string customerName
      +string phone
      +string fulfillment
      +int total
      +string paymentStatus
      +string status
      +createTickets()
      +updateStatus(status)
    }
    class OrderItem {
      +string productId
      +string productName
      +int quantity
      +int unitPrice
      +int lineTotal
      +string station
    }
    class Ticket {
      +string id
      +string station
      +string status
      +updateStatus(status)
      +print()
    }
    class Payment {
      +string reference
      +int amount
      +string status
      +simulate(outcome)
    }
    class CafeService {
      +getMenu()
      +createOrder(payload)
      +trackOrder(number, phone)
      +getAdminOrders()
    }
    Cart "1" *-- "0..*" CartItem
    Order "1" *-- "1..*" OrderItem
    Order "1" *-- "1..*" Ticket
    Order "1" o-- "0..*" Payment
    MenuItem "1" --> "0..*" OrderItem
    CafeService ..> MenuItem
    CafeService ..> Order
```

## 7. Sequence Diagram — Place Order

```mermaid
sequenceDiagram
    autonumber
    actor Customer as مشتری
    participant UI as وب‌سایت
    participant API as Cloudflare Worker
    participant DB as D1 Database
    participant Bar as باریستا
    participant Kitchen as آشپزخانه
    participant Cashier as صندوق
    Customer->>UI: انتخاب محصول و گزینه‌ها
    UI->>UI: محاسبه موقت سبد
    Customer->>UI: ثبت اطلاعات و ادامه
    UI->>API: POST /api/orders
    API->>DB: خواندن قیمت معتبر محصولات
    DB-->>API: اطلاعات منو
    API->>API: محاسبه مبلغ و ساخت شناسه
    API->>DB: ذخیره سفارش، اقلام و Ticketها
    DB-->>API: تأیید ثبت
    API-->>UI: شماره سفارش و مبلغ نهایی
    Customer->>UI: تأیید پرداخت آزمایشی
    UI->>API: POST /api/payments/demo
    API->>DB: ثبت نتیجه پرداخت و رویداد
    DB-->>API: پرداخت ثبت شد
    API-->>UI: مرجع پرداخت آزمایشی
    Note over API,DB: Ticketهای تفکیک‌شده در D1 ذخیره می‌شوند
    Bar->>API: مشاهده Ticket بار در پنل عملیاتی
    API-->>Bar: اقلام نوشیدنی
    Kitchen->>API: مشاهده Ticket آشپزخانه در پنل عملیاتی
    API-->>Kitchen: اقلام خوراکی و دسر
    Cashier->>API: مشاهده نسخه صندوق
    API-->>Cashier: خلاصه سفارش و وضعیت پرداخت
    Bar->>API: به‌روزرسانی وضعیت Ticket
    Kitchen->>API: به‌روزرسانی وضعیت Ticket
    API->>DB: محاسبه وضعیت کلی سفارش
    API-->>UI: وضعیت آماده تحویل
    UI-->>Customer: نمایش رسید و امکان پیگیری
```

## 8. قواعد کسب‌وکار و اعتبارسنجی

1. هر سفارش حداقل یک قلم دارد؛ تعداد هر قلم بین ۱ تا ۲۰ است.
2. قیمت پایه از منوی سمت سرور خوانده می‌شود و قیمت ارسال‌شده از مرورگر ملاک نیست.
3. هزینه‌ی نمونه‌ی سرویس ۵٪ از جمع اقلام است و به‌عنوان مقدار نمایشی تعریف شده است.
4. برای سفارش داخل کافه، میز و صندلی الزامی است.
5. Ticket بار فقط اقلام با `station = bar` و Ticket آشپزخانه فقط اقلام `station = kitchen` را دریافت می‌کند.
6. وضعیت کلی سفارش با تکمیل Ticketهای کاری به «آماده تحویل» تبدیل می‌شود؛ مدیر همچنان امکان اصلاح دستی وضعیت را دارد.
7. endpointهای مدیریت به Secret با نام `ADMIN_KEY` نیاز دارند.
8. پرداخت صرفاً Demo است و به PSP یا بانک متصل نیست.
