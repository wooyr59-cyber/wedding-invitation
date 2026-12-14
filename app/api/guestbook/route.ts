import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomBytes, pbkdf2Sync, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // 서버 API에서만 사용하는 비밀 키입니다. NEXT_PUBLIC_ 접두사를 붙이지 마세요.
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않았습니다.");
  }
  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = pbkdf2Sync(password, salt, 210000, 32, "sha256").toString("hex");
  return `pbkdf2$210000$${salt}$${hash}`;
}

function verifyPassword(password: string, stored: string) {
  try {
    const parts = stored.split("$");
    if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
    const iterations = Number(parts[1]);
    if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000) return false;
    const actual = pbkdf2Sync(password, parts[2], iterations, 32, "sha256");
    const expected = Buffer.from(parts[3], "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

function validId(value: unknown): value is string | number {
  return (typeof value === "number" && Number.isSafeInteger(value) && value > 0) ||
    (typeof value === "string" && /^[1-9][0-9]*$/.test(value));
}

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("wedding_messages")
      .select("id, name, content, created_at, updated_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(200);
    if (error) throw error;

    const items = (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      content: item.content,
      createdAt: item.created_at,
      updatedAt: item.updated_at
    }));
    return NextResponse.json({ items });
  } catch (error) {
    console.error("Guestbook GET failed", error);
    return NextResponse.json({ error: "방명록을 불러오지 못했습니다." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!name || name.length > 50) return badRequest("이름은 1~50자로 입력해 주세요.");
    if (!content || content.length > 5000) return badRequest("메시지는 1~5,000자로 입력해 주세요.");
    if (password.length < 4 || password.length > 32) return badRequest("비밀번호는 4~32자로 입력해 주세요.");

    const supabase = getSupabase();
    const { error } = await supabase.from("wedding_messages").insert({
      name,
      content,
      delete_password: hashPassword(password)
    });
    if (error) throw error;
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Guestbook POST failed", error);
    return NextResponse.json({ error: "메시지 등록 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = body.id;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!validId(id)) return badRequest("올바르지 않은 게시글입니다.");
    if (!name || name.length > 50) return badRequest("이름은 1~50자로 입력해 주세요.");
    if (!content || content.length > 5000) return badRequest("메시지는 1~5,000자로 입력해 주세요.");
    if (!password) return badRequest("비밀번호를 입력해 주세요.");

    const supabase = getSupabase();
    const { data: existing, error: findError } = await supabase
      .from("wedding_messages")
      .select("delete_password")
      .eq("id", id)
      .maybeSingle();
    if (findError) throw findError;
    if (!existing) return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    if (!verifyPassword(password, String(existing.delete_password))) {
      return NextResponse.json({ error: "비밀번호가 일치하지 않습니다." }, { status: 403 });
    }

    const { error: updateError } = await supabase
      .from("wedding_messages")
      .update({ name, content, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (updateError) throw updateError;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Guestbook PATCH failed", error);
    return NextResponse.json({ error: "메시지 수정 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const id = body.id;
    const password = typeof body.password === "string" ? body.password : "";
    if (!validId(id) || !password) return badRequest("게시글과 비밀번호를 확인해 주세요.");

    const supabase = getSupabase();
    const { data: existing, error: findError } = await supabase
      .from("wedding_messages")
      .select("delete_password")
      .eq("id", id)
      .maybeSingle();
    if (findError) throw findError;
    if (!existing) return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    if (!verifyPassword(password, String(existing.delete_password))) {
      return NextResponse.json({ error: "비밀번호가 일치하지 않습니다." }, { status: 403 });
    }

    const { error: deleteError } = await supabase.from("wedding_messages").delete().eq("id", id);
    if (deleteError) throw deleteError;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Guestbook DELETE failed", error);
    return NextResponse.json({ error: "메시지 삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}
