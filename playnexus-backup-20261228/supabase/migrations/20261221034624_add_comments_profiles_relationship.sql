/*
# Add foreign key: comments.user_id -> profiles.id

1. Problem
- The frontend joins comments with profiles (to show author names/avatars).
- comments.user_id references auth.users, not profiles, so the Data API
  cannot detect an embed relationship and returns error PGRST200.

2. Changes
- Add a foreign key constraint comments(user_id) -> profiles(id) with
  ON DELETE CASCADE. Every comment already has a matching profile row
  (profiles are created on sign-up), so the constraint applies cleanly.
- No columns are added or removed; no data is modified.

3. Security
- No RLS or grant changes. Existing policies remain in effect.
*/

ALTER TABLE public.comments
  DROP CONSTRAINT IF EXISTS comments_profiles_fk;

ALTER TABLE public.comments
  ADD CONSTRAINT comments_profiles_fk
  FOREIGN KEY (user_id) REFERENCES public.profiles(id)
  ON DELETE CASCADE;
