-- Tambah kolom file_ids (array) ke tabel shares agar share link bisa berisi banyak file
-- Jalankan di Supabase Dashboard → SQL Editor

-- 1. Buat file_id boleh null (agar insert hanya dengan file_ids tidak error)
ALTER TABLE public.shares
  ALTER COLUMN file_id DROP NOT NULL;

-- 2. Tambah kolom file_ids
ALTER TABLE public.shares
  ADD COLUMN IF NOT EXISTS file_ids uuid[];
