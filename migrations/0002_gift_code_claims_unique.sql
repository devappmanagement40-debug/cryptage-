DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.gift_code_claims
    GROUP BY gift_code_id, user_id
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'Cannot add gift-code uniqueness: duplicate member/code claims already exist.';
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "gift_code_claims_code_user_unique_idx"
  ON public.gift_code_claims ("gift_code_id", "user_id");
