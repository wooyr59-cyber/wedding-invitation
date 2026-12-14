import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { randomBytes, pbkdf2Sync, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL 환경변수가 설정되지 않았습니다.");
  return neon(databaseUrl);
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

export async function GET() {
  try {
    const sql = getSql();
    const items = await sql`
      SELECT id, name, content, created_at AS "createdAt", updated_at AS "updatedAt"
      FROM wedding_messages
      ORDER BY created_at DESC, id DESC
      LIMIT 200
    `;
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
    const sql = getSql();
    await sql`
      INSERT INTO wedding_messages (name, content, delete_password)
      VALUES (${name}, ${content}, ${hashPassword(password)})
    `;
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Guestbook POST failed", error);
    return NextResponse.json({ error: "메시지 등록 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!Number.isSafeInteger(id) || id <= 0) return badRequest("올바르지 않은 게시글입니다.");
    if (!name || name.length > 50) return badRequest("이름은 1~50자로 입력해 주세요.");
    if (!content || content.length > 5000) return badRequest("메시지는 1~5,000자로 입력해 주세요.");
    if (!password) return badRequest("비밀번호를 입력해 주세요.");
    const sql = getSql();
    const rows = await sql`SELECT delete_password FROM wedding_messages WHERE id = ${id} LIMIT 1`;
    if (rows.length === 0) return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    if (!verifyPassword(password, String(rows[0].delete_password))) return NextResponse.json({ error: "비밀번호가 일치하지 않습니다." }, { status: 403 });
    await sql`
      UPDATE wedding_messages
      SET name = ${name}, content = ${content}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Guestbook PATCH failed", error);
    return NextResponse.json({ error: "메시지 수정 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const id = Number(body.id);
    const password = typeof body.password === "string" ? body.password : "";
    if (!Number.isSafeInteger(id) || id <= 0 || !password) return badRequest("게시글과 비밀번호를 확인해 주세요.");
    const sql = getSql();
    const rows = await sql`SELECT delete_password FROM wedding_messages WHERE id = ${id} LIMIT 1`;
    if (rows.length === 0) return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    if (!verifyPassword(password, String(rows[0].delete_password))) return NextResponse.json({ error: "비밀번호가 일치하지 않습니다." }, { status: 403 });
    await sql`DELETE FROM wedding_messages WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Guestbook DELETE failed", error);
    return NextResponse.json({ error: "메시지 삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}
