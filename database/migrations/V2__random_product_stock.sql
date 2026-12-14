-- Assign a random demo stock from 0 to 50 to every product already in the table.
UPDATE public.products
SET stock = FLOOR(RANDOM() * 51)::INTEGER;
