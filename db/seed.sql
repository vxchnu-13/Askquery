INSERT INTO customers (id, name, city) VALUES
(1,'Arun Kumar','Chennai'), (2,'Priya Raman','Chennai'), (3,'Karthik S','Coimbatore'),
(4,'Divya Lakshmi','Madurai'), (5,'Rahul Sharma','Delhi'), (6,'Sneha Patil','Pune'),
(7,'Vikram Rao','Hyderabad'), (8,'Ananya Iyer','Bengaluru'), (9,'Mohammed Faiz','Hyderabad'),
(10,'Neha Gupta','Delhi'), (11,'Suresh Babu','Chennai'), (12,'Meera Nair','Kochi'),
(13,'Amit Shah','Mumbai'), (14,'Pooja Mehta','Mumbai'), (15,'Sanjay Das','Kolkata'),
(16,'Lakshmi Narayanan','Bengaluru'), (17,'Harini V','Coimbatore'), (18,'Joseph Mathew','Kochi'),
(19,'Ritu Verma','Pune'), (20,'Ganesh M','Madurai'),
-- these two never order (useful for eval questions)
(21,'Kavya R','Chennai'), (22,'Imran Khan','Mumbai');

INSERT INTO products (id, name, category, price) VALUES
(1,'Laptop','Electronics',55000), (2,'Smartphone','Electronics',18000),
(3,'Headphones','Electronics',2500), (4,'Office Chair','Furniture',7500),
(5,'Study Table','Furniture',6200), (6,'Backpack','Accessories',1400),
(7,'Water Bottle','Accessories',450), (8,'Notebook Pack','Stationery',300),
(9,'Pen Set','Stationery',180), (10,'Smart Watch','Electronics',4200);

-- 120 orders in 2026. Formula based, not random: same data every run.
INSERT INTO orders (id, customer_id, city, order_date)
SELECT i, c.id, c.city, DATE '2026-01-01' + ((i * 3) % 360)
FROM generate_series(1, 120) AS i
JOIN customers c ON c.id = 1 + ((i * 7 + i / 20) % 20);

-- 1 to 3 products per order
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT o.id, p.id, 1 + ((o.id + n) % 3), p.price
FROM orders o
CROSS JOIN LATERAL generate_series(1, 1 + (o.id % 3)) AS n
JOIN products p ON p.id = 1 + ((o.id + n * 3 + o.id / 10) % 10);

-- order total = sum of its items
UPDATE orders o SET amount = t.total
FROM (SELECT order_id, SUM(quantity * unit_price) AS total
      FROM order_items GROUP BY order_id) t
WHERE t.order_id = o.id;
