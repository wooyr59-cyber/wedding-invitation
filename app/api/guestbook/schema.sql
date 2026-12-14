-- Supabase SQL Editor에서 실행하세요.
-- 기존 wedding_messages 테이블이 있으면 유지하고 필요한 컬럼만 보완합니다.
CREATE TABLE IF NOT EXISTS public.wedding_messages (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    delete_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.wedding_messages
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_wedding_messages_created_at
    ON public.wedding_messages (created_at DESC, id DESC);

-- 브라우저의 anon 키로 테이블에 직접 접근하지 못하도록 RLS를 활성화합니다.
-- 서버 API는 SUPABASE_SERVICE_ROLE_KEY로 접근합니다.
ALTER TABLE public.wedding_messages ENABLE ROW LEVEL SECURITY;
