PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL,
  category_label TEXT NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL CHECK(price >= 0),
  image TEXT NOT NULL,
  badge TEXT,
  station TEXT NOT NULL CHECK(station IN ('bar','kitchen')),
  available INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  fulfillment TEXT NOT NULL CHECK(fulfillment IN ('dinein','takeaway')),
  table_no TEXT,
  seat_no TEXT,
  notes TEXT,
  subtotal INTEGER NOT NULL,
  service_fee INTEGER NOT NULL,
  total INTEGER NOT NULL,
  payment_method TEXT NOT NULL CHECK(payment_method IN ('online_demo','counter')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK(payment_status IN ('pending','paid','failed')),
  payment_reference TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK(status IN ('received','preparing','ready','served','cancelled')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 20),
  size TEXT NOT NULL DEFAULT 'regular',
  milk TEXT NOT NULL DEFAULT 'regular',
  temperature TEXT NOT NULL DEFAULT 'hot',
  extras_json TEXT NOT NULL DEFAULT '[]',
  item_note TEXT,
  unit_price INTEGER NOT NULL,
  line_total INTEGER NOT NULL,
  station TEXT NOT NULL CHECK(station IN ('bar','kitchen'))
);

CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  station TEXT NOT NULL CHECK(station IN ('customer','cashier','bar','kitchen')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','in_progress','done')),
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'NOIR_DEMO_GATEWAY',
  reference TEXT,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('paid','failed')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_events (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  actor TEXT NOT NULL,
  event_type TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_phone_number ON orders(phone, number);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_tickets_order ON tickets(order_id, station);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(station, status);
CREATE INDEX IF NOT EXISTS idx_events_order ON order_events(order_id, created_at);

INSERT OR IGNORE INTO menu_items (id,name,name_en,category,category_label,description,price,image,badge,station,sort_order) VALUES
('espresso','اسپرسو','ESPRESSO','coffee','قهوه گرم','شات کوتاه، غلیظ و خوش‌عطر با کرمای طلایی.',45000,'menu/espresso.webp','کلاسیک','bar',1),
('doppio','اسپرسو دبل','DOPPIO','coffee','قهوه گرم','دو شات اسپرسو برای شروعی پرانرژی‌تر.',58000,'menu/espresso.webp','قوی‌تر','bar',2),
('americano','آمریکانو','AMERICANO','coffee','قهوه گرم','اسپرسو و آب داغ؛ ساده، تمیز و متعادل.',59000,'menu/espresso.webp','محبوب','bar',3),
('cappuccino','کاپوچینو','CAPPUCCINO','coffee','قهوه گرم','اسپرسو، شیر بخار داده‌شده و فوم مخملی.',88000,'menu/cappuccino.webp','پرفروش','bar',4),
('latte','لاته کلاسیک','CAFFÈ LATTE','coffee','قهوه گرم','ترکیب لطیف اسپرسو و شیر با لایه‌ای نرم.',92000,'menu/cappuccino.webp','نرم و لطیف','bar',5),
('mocha','موکا','MOCHA','coffee','قهوه گرم','قهوه و شکلات تلخ؛ انتخابی برای عاشقان کاکائو.',108000,'menu/brownie.webp','شکلاتی','bar',6),
('iced-latte','آیس لاته','ICED LATTE','cold','نوشیدنی سرد','اسپرسو و شیر سرد روی یخ، خنک و متعادل.',96000,'menu/iced-latte.webp','خنک و محبوب','bar',7),
('cold-brew','کلد برو','COLD BREW','cold','نوشیدنی سرد','قهوه دم‌سرد با طعمی نرم و اسیدیته‌ی ملایم.',95000,'menu/iced-latte.webp','دم‌آوری ۱۸ ساعته','bar',8),
('iced-matcha','آیس ماچا','ICED MATCHA','tea','چای و ماچا','ماچای ژاپنی، شیر و یخ؛ سبز، لطیف و خاص.',125000,'menu/matcha.webp','انتخاب خاص','bar',9),
('hibiscus','چای ترش یخی','HIBISCUS ICED TEA','cold','نوشیدنی سرد','دم‌نوش هیبیسکوس با طعم میوه‌ای و رنگ طبیعی.',82000,'menu/hibiscus.webp','بدون قهوه','bar',10),
('brownie','براونی شکلاتی','CHOCOLATE BROWNIE','dessert','دسر','براونی گرم با بافت فاجی و سس شکلات.',96000,'menu/brownie.webp','تازه پخته','kitchen',11),
('pistachio-cheesecake','چیزکیک پسته','PISTACHIO CHEESECAKE','dessert','دسر','چیزکیک خامه‌ای با پسته‌ی خردشده و پایه بیسکویتی.',128000,'menu/pistachio-cheesecake.webp','ویژه نوآر','kitchen',12),
('croissant','کروسان کره‌ای','BUTTER CROISSANT','dessert','دسر','لایه‌لایه، ترد و با عطر کره‌ی تازه.',75000,'menu/croissant.webp','صبحانه','kitchen',13),
('panini','پنینی مرغ و پنیر','CHICKEN PANINI','food','خوراکی','مرغ گریل، پنیر کش‌دار و سبزیجات تازه در نان برشته.',148000,'menu/panini.webp','گرم و سیرکننده','kitchen',14),
('pistachio-cake','کیک روز پسته','PISTACHIO CAKE','dessert','دسر','کیک روز با کرم پسته؛ مناسب همراه قهوه.',115000,'menu/pistachio-cheesecake.webp','پیشنهاد باریستا','kitchen',15);
