PRAGMA foreign_keys = ON;

ALTER TABLE menu_items ADD COLUMN prep_minutes INTEGER NOT NULL DEFAULT 5;
ALTER TABLE orders ADD COLUMN table_id TEXT;
ALTER TABLE orders ADD COLUMN table_fee INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN party_size INTEGER NOT NULL DEFAULT 2;
ALTER TABLE orders ADD COLUMN estimated_ready_at TEXT;
ALTER TABLE orders ADD COLUMN prep_minutes INTEGER NOT NULL DEFAULT 8;
ALTER TABLE tickets ADD COLUMN estimated_minutes INTEGER NOT NULL DEFAULT 5;

CREATE TABLE IF NOT EXISTS cafe_tables (
 id TEXT PRIMARY KEY, number TEXT NOT NULL UNIQUE, zone TEXT NOT NULL, zone_label TEXT NOT NULL, seats INTEGER NOT NULL CHECK(seats BETWEEN 1 AND 10), kind TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, features_json TEXT NOT NULL DEFAULT '[]', reservation_fee INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reservations (
 id TEXT PRIMARY KEY, number TEXT NOT NULL UNIQUE, customer_name TEXT NOT NULL, phone TEXT NOT NULL, party_size INTEGER NOT NULL CHECK(party_size BETWEEN 1 AND 10), reservation_date TEXT NOT NULL, start_time TEXT NOT NULL, duration_minutes INTEGER NOT NULL DEFAULT 90, table_id TEXT NOT NULL REFERENCES cafe_tables(id), seat_numbers TEXT NOT NULL DEFAULT '1', reservation_fee INTEGER NOT NULL DEFAULT 0, notes TEXT, status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('pending','confirmed','arrived','seated','completed','cancelled','no_show')), source TEXT NOT NULL DEFAULT 'web', created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reservation_date_time ON reservations(reservation_date,start_time,status);
CREATE INDEX IF NOT EXISTS idx_reservation_table ON reservations(table_id,reservation_date,status);
CREATE INDEX IF NOT EXISTS idx_orders_table_status ON orders(table_id,status,created_at);

UPDATE menu_items SET available=0;

INSERT INTO menu_items (id,name,name_en,category,category_label,description,price,image,badge,station,prep_minutes,sort_order,available) VALUES
('espresso','اسپرسو','ESPRESSO','coffee','قهوه و اسپرسو','شات کوتاه و غلیظ با کرمای فندقی؛ از دانه‌های تازه‌برشت نوآر.',52000,'menu/espresso.webp','کلاسیک','bar',3,1,1),
('doppio','اسپرسو دبل','DOPPIO','coffee','قهوه و اسپرسو','دو شات اسپرسو برای طعمی عمیق‌تر و انرژی بیشتر.',69000,'menu/espresso.webp','دو شات','bar',4,2,1),
('ristretto','ریسترتو','RISTRETTO','coffee','قهوه و اسپرسو','عصاره‌گیری کوتاه با بدنه غلیظ و شیرینی طبیعی.',56000,'menu/espresso.webp','باریستا پسند','bar',3,3,1),
('americano','آمریکانو','AMERICANO','coffee','قهوه و اسپرسو','اسپرسو و آب داغ؛ شفاف، متعادل و خوش‌عطر.',72000,'menu/espresso.webp','محبوب','bar',4,4,1),
('cappuccino','کاپوچینو','CAPPUCCINO','coffee','قهوه و اسپرسو','اسپرسو، شیر بخار داده‌شده و فوم مخملی با لاته‌آرت.',98000,'menu/cappuccino.webp','پرفروش','bar',5,5,1),
('latte','لاته کلاسیک','CAFFÈ LATTE','coffee','قهوه و اسپرسو','ترکیب لطیف اسپرسو و شیر با لایه‌ای نرم و ابریشمی.',105000,'menu/cappuccino.webp','نرم و لطیف','bar',5,6,1),
('flat-white','فلت وایت','FLAT WHITE','coffee','قهوه و اسپرسو','دبل ریسترتو با میکروفوم یکدست و بافتی متراکم.',108000,'menu/cappuccino.webp','تخصصی','bar',5,7,1),
('cortado','کورتادو','CORTADO','coffee','قهوه و اسپرسو','اسپرسو با مقدار کمی شیر گرم؛ تعادل قهوه و لطافت.',89000,'menu/cappuccino.webp','اسپانیایی','bar',4,8,1),
('mocha','موکا تلخ','DARK MOCHA','coffee','قهوه و اسپرسو','اسپرسو، شکلات تلخ و شیر بخار داده‌شده با خامه اختیاری.',129000,'menu/brownie.webp','شکلاتی','bar',6,9,1),
('caramel-macchiato','کارامل ماکیاتو','CARAMEL MACCHIATO','coffee','قهوه و اسپرسو','شیر و وانیل، اسپرسو و خطوط کارامل دست‌ساز.',135000,'menu/iced-latte.webp','امضای نوآر','bar',6,10,1),
('spanish-latte','اسپانیش لاته','SPANISH LATTE','coffee','قهوه و اسپرسو','اسپرسو با شیر غلیظ و شیرینی ملایم به سبک اسپانیایی.',132000,'menu/cappuccino.webp','خامه‌ای','bar',5,11,1),
('vanilla-latte','لاته وانیل','VANILLA LATTE','coffee','قهوه و اسپرسو','لاته کلاسیک با سیروپ وانیل طبیعی و رایحه دلنشین.',124000,'menu/cappuccino.webp','معطر','bar',5,12,1),
('v60','قهوه دمی V60','V60 POUR OVER','brew','قهوه دمی و تخصصی','دم‌آوری دستی با پروفایل شفاف و نت‌های میوه‌ای دانه روز.',118000,'menu/espresso.webp','دم‌آوری دستی','bar',7,13,1),
('french-press','فرنچ پرس','FRENCH PRESS','brew','قهوه دمی و تخصصی','قهوه با بدنه کامل و روغن‌های طبیعی، مناسب اشتراک‌گذاری.',112000,'menu/espresso.webp','بدنه کامل','bar',6,14,1),
('cold-brew','کلد برو ۱۸ ساعته','COLD BREW','coldcoffee','قهوه سرد','قهوه دم‌سرد با اسیدیته ملایم و پایان شیرین.',119000,'menu/iced-latte.webp','۱۸ ساعت دم‌آوری','bar',3,15,1),
('iced-latte','آیس لاته','ICED LATTE','coldcoffee','قهوه سرد','اسپرسو و شیر سرد روی یخ شفاف؛ خنک و متعادل.',119000,'menu/iced-latte.webp','محبوب تابستان','bar',4,16,1),
('iced-americano','آیس آمریکانو','ICED AMERICANO','coldcoffee','قهوه سرد','اسپرسو، آب خنک و یخ؛ انتخابی سبک و پرطراوت.',89000,'menu/iced-latte.webp','بدون شیر','bar',3,17,1),
('espresso-tonic','اسپرسو تونیک','ESPRESSO TONIC','coldcoffee','قهوه سرد','اسپرسو روی تونیک خنک با پیچ پوست پرتقال.',128000,'menu/hibiscus.webp','ترش و تلخ','bar',4,18,1),
('hot-chocolate','هات چاکلت','HOT CHOCOLATE','hot','نوشیدنی گرم','شکلات تلخ ذوب‌شده با شیر گرم و فوم لطیف.',118000,'menu/brownie.webp','بدون قهوه','bar',5,19,1),
('chai-latte','چای لاته ادویه‌ای','SPICED CHAI LATTE','hot','نوشیدنی گرم','چای سیاه، دارچین، هل و شیر بخار داده‌شده.',125000,'menu/cappuccino.webp','معطر','bar',6,20,1),
('earl-grey','چای ارل‌گری','EARL GREY TEA','tea','چای و دمنوش','چای سیاه معطر با رایحه برگاموت و سرو در قوری.',76000,'menu/hibiscus.webp','کلاسیک','bar',5,21,1),
('masala-tea','چای ماسالا','MASALA TEA','tea','چای و دمنوش','ترکیب چای، زنجبیل، هل، دارچین و شیر گرم.',98000,'menu/cappuccino.webp','ادویه‌ای','bar',7,22,1),
('hibiscus','دمنوش چای ترش','HIBISCUS TEA','tea','چای و دمنوش','هیبیسکوس و تکه‌های میوه با رنگ ruby و طعم دلپذیر.',79000,'menu/hibiscus.webp','گیاهی','bar',6,23,1),
('iced-matcha','آیس ماچا لاته','ICED MATCHA LATTE','matcha','ماچا و نوشیدنی سبز','ماچای ژاپنی با شیر سرد و یخ؛ سبز، لطیف و خاص.',148000,'menu/matcha.webp','انتخاب خاص','bar',5,24,1),
('matcha-latte','ماچا لاته گرم','HOT MATCHA LATTE','matcha','ماچا و نوشیدنی سبز','ماچای الک‌شده با آب گرم و میکروفوم شیر.',142000,'menu/matcha.webp','آنتی‌اکسیدان','bar',5,25,1),
('caramel-frappe','فراپه کارامل','CARAMEL FRAPPÉ','frappe','فراپه و نوشیدنی یخی','قهوه، یخ خردشده، شیر و کارامل با خامه اختیاری.',155000,'menu/iced-latte.webp','خنک و خامه‌ای','bar',6,26,1),
('mocha-frappe','فراپه موکا','MOCHA FRAPPÉ','frappe','فراپه و نوشیدنی یخی','قهوه و شکلات در بافت یخی و غلیظ.',159000,'menu/brownie.webp','شکلاتی','bar',6,27,1),
('berry-smoothie','اسموتی بری','BERRY SMOOTHIE','smoothie','اسموتی و شیک','توت‌فرنگی، بلوبری و ماست یونانی با بافت خنک.',145000,'menu/hibiscus.webp','میوه واقعی','bar',5,28,1),
('mango-smoothie','اسموتی انبه','MANGO SMOOTHIE','smoothie','اسموتی و شیک','انبه رسیده، ماست و کمی عسل؛ گرمسیری و لطیف.',139000,'menu/hibiscus.webp','بدون قهوه','bar',5,29,1),
('vanilla-milkshake','میلک‌شیک وانیل','VANILLA MILKSHAKE','smoothie','اسموتی و شیک','بستنی وانیلی، شیر سرد و خامه تازه.',142000,'menu/iced-latte.webp','کلاسیک','bar',5,30,1),
('virgin-mojito','موهیتو بدون الکل','VIRGIN MOJITO','mocktail','ماکتیل و نوشیدنی میوه‌ای','نعناع تازه، لیموترش، سودا و یخ خردشده.',119000,'menu/hibiscus.webp','تازه و خنک','bar',4,31,1),
('berry-mocktail','ماکتیل بری','BERRY MOCKTAIL','mocktail','ماکتیل و نوشیدنی میوه‌ای','سیروپ توت‌های جنگلی، لیمو، سودا و یخ.',132000,'menu/hibiscus.webp','امضای نوآر','bar',4,32,1),
('brownie','براونی شکلاتی','CHOCOLATE BROWNIE','cake','کیک و شیرینی','براونی فاجی با شکلات تلخ، مغز نرم و سس شکلات.',112000,'menu/brownie.webp','تازه پخته','kitchen',4,33,1),
('pistachio-cheesecake','چیزکیک پسته','PISTACHIO CHEESECAKE','cheesecake','چیزکیک و دسر سرد','چیزکیک خامه‌ای با پسته سبز و پایه بیسکویتی کره‌ای.',158000,'menu/pistachio-cheesecake.webp','ویژه نوآر','kitchen',3,34,1),
('lotus-cheesecake','چیزکیک لوتوس','LOTUS CHEESECAKE','cheesecake','چیزکیک و دسر سرد','کرم پنیر لطیف با بیسکویت و سس کارامل لوتوس.',162000,'menu/pistachio-cheesecake.webp','پرطرفدار','kitchen',3,35,1),
('blueberry-cheesecake','چیزکیک بلوبری','BLUEBERRY CHEESECAKE','cheesecake','چیزکیک و دسر سرد','چیزکیک نیویورکی با سس بلوبری و میوه تازه.',155000,'menu/pistachio-cheesecake.webp','میوه‌ای','kitchen',3,36,1),
('red-velvet','کیک ردولوت','RED VELVET CAKE','cake','کیک و شیرینی','لایه‌های مخملی کاکائویی با کرم پنیر.',149000,'menu/pistachio-cheesecake.webp','کیک روز','kitchen',3,37,1),
('carrot-cake','کیک هویج و گردو','CARROT WALNUT CAKE','cake','کیک و شیرینی','کیک مرطوب هویج، گردو و کرم دارچینی.',132000,'menu/pistachio-cheesecake.webp','خانگی','kitchen',3,38,1),
('tiramisu','تیرامیسو','TIRAMISU','dessert','دسرهای ویژه','لایه‌های ماسکارپونه، بیسکویت قهوه‌ای و پودر کاکائو.',158000,'menu/brownie.webp','ایتالیایی','kitchen',3,39,1),
('lemon-tart','تارت لیمو','LEMON TART','dessert','دسرهای ویژه','کرم لیموی تازه در پوسته ترد کره‌ای با مرنگ سبک.',128000,'menu/pistachio-cheesecake.webp','ترش و شیرین','kitchen',3,40,1),
('croissant','کروسان کره‌ای','BUTTER CROISSANT','pastry','شیرینی و نانوایی','لایه‌لایه، ترد و با عطر کره واقعی؛ روزانه پخته می‌شود.',89000,'menu/croissant.webp','صبحانه','kitchen',4,41,1),
('cinnamon-roll','رول دارچین','CINNAMON ROLL','pastry','شیرینی و نانوایی','خمیر نرم با دارچین، شکر قهوه‌ای و گلیز وانیلی.',98000,'menu/croissant.webp','گرم سرو می‌شود','kitchen',5,42,1),
('macaron-box','ماکارون سه‌تایی','MACARON TRIO','pastry','شیرینی و نانوایی','سه ماکارون بادامی با طعم پسته، تمشک و شکلات.',115000,'menu/pistachio-cheesecake.webp','فرانسوی','kitchen',2,43,1),
('pancake-stack','پنکیک میوه‌ای','BERRY PANCAKES','breakfast','صبحانه و برانچ','پنکیک نرم با میوه فصل، عسل و کره.',168000,'menu/croissant.webp','برانچ','kitchen',10,44,1),
('avocado-toast','تست آووکادو','AVOCADO TOAST','breakfast','صبحانه و برانچ','نان تست خمیرترش، آووکادو، تخم‌مرغ و سبزی تازه.',178000,'menu/panini.webp','سبک و تازه','kitchen',9,45,1),
('croissant-sandwich','کروسان بوقلمون','TURKEY CROISSANT','sandwich','ساندویچ و غذای سبک','کروسان کره‌ای با بوقلمون دودی، پنیر و روکولا.',185000,'menu/panini.webp','پیشنهاد سرآشپز','kitchen',7,46,1),
('chicken-panini','پنینی مرغ و پنیر','CHICKEN PANINI','sandwich','ساندویچ و غذای سبک','مرغ گریل، پنیر کش‌دار، گوجه و سس پستو در نان برشته.',198000,'menu/panini.webp','پرفروش','kitchen',9,47,1),
('club-sandwich','کلاب ساندویچ','NOIR CLUB SANDWICH','sandwich','ساندویچ و غذای سبک','مرغ، بیکن بوقلمون، تخم‌مرغ، کاهو و سس مخصوص نوآر.',218000,'menu/panini.webp','سیرکننده','kitchen',11,48,1),
('caesar-salad','سالاد سزار مرغ','CHICKEN CAESAR SALAD','sandwich','ساندویچ و غذای سبک','کاهوی تازه، مرغ گریل، پارمزان و سس سزار.',189000,'menu/panini.webp','تازه آماده می‌شود','kitchen',8,49,1),
('affogato','آفوگاتو','AFFOGATO','special','ویژه و فصلی','یک شات اسپرسوی تازه روی ژلاتوی وانیل؛ تضاد گرم و سرد در یک دسر ایتالیایی.',142000,'menu/brownie.webp','ویژه نوآر','bar',4,50,1)
ON CONFLICT(id) DO UPDATE SET name=excluded.name,name_en=excluded.name_en,category=excluded.category,category_label=excluded.category_label,description=excluded.description,price=excluded.price,image=excluded.image,badge=excluded.badge,station=excluded.station,prep_minutes=excluded.prep_minutes,sort_order=excluded.sort_order,available=excluded.available;

INSERT OR IGNORE INTO cafe_tables (id,number,zone,zone_label,seats,kind,x,y,features_json,reservation_fee,sort_order) VALUES
('A01','A01','indoor','سالن اصلی',2,'standard',14,19,'["آرام","نزدیک ورودی"]',0,1),
('A02','A02','indoor','سالن اصلی',4,'standard',38,19,'["مناسب خانواده"]',0,2),
('A03','A03','indoor','سالن اصلی',2,'standard',62,19,'["نور ملایم"]',0,3),
('A04','A04','indoor','سالن اصلی',4,'standard',86,19,'["مناسب گفت‌وگو"]',0,4),
('A05','A05','indoor','سالن اصلی',2,'standard',14,38,'["نزدیک کتابخانه"]',0,5),
('A06','A06','indoor','سالن اصلی',4,'standard',38,38,'["فضای باز"]',0,6),
('W01','W01','window','کنار پنجره',2,'window',62,38,'["منظره شهر","نور طبیعی"]',0,7),
('W02','W02','window','کنار پنجره',2,'window',86,38,'["منظره شهر","نور طبیعی"]',0,8),
('W03','W03','window','کنار پنجره',4,'window',14,57,'["مناسب خانواده"]',0,9),
('AQ01','AQ01','aquarium','کنار آکواریوم',2,'aquarium',38,57,'["نمای آکواریوم","فضای آرام"]',35000,10),
('AQ02','AQ02','aquarium','کنار آکواریوم',4,'aquarium',62,57,'["نمای پانورامای آکواریوم"]',50000,11),
('AQ03','AQ03','aquarium', 'کنار آکواریوم',2,'aquarium',86,57,'["آکواریوم","مناسب قرار"]',35000,12),
('T01','T01','terrace','تراس',2,'terrace',14,76,'["هوای آزاد","نمای غروب"]',25000,13),
('T02','T02','terrace','تراس',4,'terrace',38,76,'["هوای آزاد","مناسب جمع دوستان"]',40000,14),
('T03','T03','terrace','تراس',4,'terrace',62,76,'["نمای شهر","نورپردازی شب"]',40000,15),
('V01','V01','vip','لانژ VIP',4,'vip',86,76,'["حریم خصوصی","سرویس اختصاصی"]',120000,16),
('V02','V02','vip','لانژ VIP',6,'vip',14,93,'["میز بزرگ","مناسب جلسه"]',160000,17),
('B01','B01','bar','کانتر بار',1,'bar',38,93,'["تماشای باریستا"]',0,18),
('B02','B02','bar','کانتر بار',1,'bar',62,93,'["کانتر قهوه"]',0,19),
('B03','B03','bar','کانتر بار',1,'bar',86,93,'["کانتر قهوه"]',0,20);
