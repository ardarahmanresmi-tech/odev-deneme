import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";
import type { CustomerInput, CustomerStatus } from "@/types/customer";

export const dynamic = "force-dynamic";

const VALID_STATUSES: ReadonlySet<CustomerStatus> = new Set([
  "lead",
  "active",
  "inactive",
]);

function parseId(rawId: string): number | null {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isPgUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Geçersiz müşteri ID." },
        { status: 400 }
      );
    }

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
        UPDATE customers
        SET name = $1,
            email = $2,
            phone = $3,
            company = $4,
            status = $5,
            notes = $6,
            updated_at = NOW()
        WHERE id = $7
        RETURNING id, name, email, phone, company, status, notes, created_at, updated_at
      `,
      [name, email, phone, company, status, notes, id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Müşteri bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json({ customer: result.rows[0] });
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      return NextResponse.json(
        { error: "Bu e-posta adresi başka bir müşteride kullanılıyor." },
        { status: 409 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Müşteri güncellenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json(
        { error: "Geçersiz müşteri ID." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();
    const result = await pool.query(
      "DELETE FROM customers WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Müşteri bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deletedId: id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Müşteri silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
