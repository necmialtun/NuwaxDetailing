BEGIN;

INSERT INTO public.services
(name, price, duration_minutes, loyalty_points, is_active)
VALUES
('Dış Yıkama', 300, 30, 10, true),
('İç-Dış Yıkama', 500, 60, 20, true),
('Detaylı Temizlik', 2000, 180, 50, true),
('Pasta Cila', 4000, 240, 80, true),
('Boya Koruma', 5000, 300, 100, true);

INSERT INTO public.business_hours
(day_of_week, opening_time, closing_time, is_closed, capacity)
VALUES
(1, '09:00', '18:00', false, 1),
(2, '09:00', '18:00', false, 1),
(3, '09:00', '18:00', false, 1),
(4, '09:00', '18:00', false, 1),
(5, '09:00', '18:00', false, 1),
(6, '09:00', '18:00', false, 1),
(7, '09:00', '18:00', false, 1);

COMMIT;
