-- v1.3.0: delivery details, consistent legacy catalogue labels and no-password demo configuration.
ALTER TABLE orders ADD COLUMN delivery_address TEXT NOT NULL DEFAULT '';

-- Align two legacy seed rows with the customer-facing catalogue.
UPDATE menu_items
SET name = 'کیک پسته‌ای', name_en = 'PISTACHIO CAKE', category = 'cake', category_label = 'کیک و شیرینی',
    image = 'menu/pistachio-cheesecake.webp', station = 'kitchen', prep_minutes = 4, available = 1
WHERE id = 'pistachio-cake';

UPDATE menu_items
SET name = 'پنینی کلاسیک گریل', name_en = 'CLASSIC GRILLED PANINI', category = 'sandwich', category_label = 'ساندویچ و غذای سبک',
    image = 'menu/panini.webp', station = 'kitchen', prep_minutes = 8, available = 1
WHERE id = 'panini';
