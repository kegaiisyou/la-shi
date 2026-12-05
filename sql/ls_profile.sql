-- 公开资料：读所有人，写自己（CloudBase RLS 全开 + 客户端只写自己的 uid）
CREATE TABLE IF NOT EXISTS public.ls_profile (
  uid text PRIMARY KEY,
  name text,
  skin text,
  lv int,
  atk int,
  hp int,
  def int,
  best int,
  tower int,
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.ls_profile ENABLE ROW LEVEL SECURITY;
CREATE POLICY ls_profile_read ON public.ls_profile FOR SELECT TO public USING (true);
CREATE POLICY ls_profile_ins ON public.ls_profile FOR INSERT TO public WITH CHECK (true);
CREATE POLICY ls_profile_upd ON public.ls_profile FOR UPDATE TO public USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE ON public.ls_profile TO anon, authenticated;
