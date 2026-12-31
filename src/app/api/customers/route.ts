import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";
import type { CustomerInput, CustomerStatus } from "@/types/customer";

export const dynamic = "force-dynamic";

const VALID_STATUSES: ReadonlySet<CustomerStatus> = new Set([
  "lead",
  "active",
  "inactive",
]);

function isPgUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

export async function GET(request: NextRequest) {
  try {
    await ensureSchema();
    const pool = getPool();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status")?.trim() ?? "";

    const conditions: string[] = [];
    const values: string[] = [];

    if (search) {
      values.push(`%${search}%`);
      const idx = values.length;
      conditions.push(
        `(name ILIKE $${idx} OR email ILIKE $${idx} OR company ILIKE $${idx} OR phone ILIKE $${idx})`
      );
    }

    if (status && VALID_STATUSES.has(status as CustomerStatus)) {
      values.push(status);
      conditions.push(`status = $${values.length}`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const query = `
      SELECT id, name, email, phone, company, status, notes, created_at, updated_at
      FROM customers
      ${whereClause}
      ORDER BY created_at DESC, id DESC
    `;

    const result = await pool.query(query, values);
    return NextResponse.json({ customers: result.rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Müşteriler listelenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CustomerInput>;
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const company = body.company?.trim() ?? "";
    const notes = body.notes?.trim() ?? "";
    const status: CustomerStatus = VALID_STATUSES.has(
      body.status as CustomerStatus
    )
      ? (body.status as CustomerStatus)
      : "lead";

    if (!name || !email) {
      return NextResponse.json(
        { error: "Ad Soyad ve E-posta alanları zorunludur." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();
    const result = await pool.query(
      `
        INSERT INTO customers (name, email, phone, company, status, notes)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, name, email, phone, company, status, notes, created_at, updated_at
      `,
      [name, email, phone, company, status, notes]
    );

    return NextResponse.json({ customer: result.rows[0] }, { status: 201 });
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      return NextResponse.json(
        { error: "Bu e-posta adresi ile kayıtlı bir müşteri zaten var." },
        { status: 409 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Müşteri oluşturulamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
