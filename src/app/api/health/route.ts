import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSchema();
    const pool = getPool();
    const result = await pool.query("SELECT NOW() AS server_time");
    return NextResponse.json({
      status: "ok",
      database: "connected",
      serverTime: result.rows[0]?.server_time ?? null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Veritabanı bağlantısı başarısız.";
    return NextResponse.json(
      { status: "error", database: "disconnected", message },
      { status: 500 }
    );
  }
}
