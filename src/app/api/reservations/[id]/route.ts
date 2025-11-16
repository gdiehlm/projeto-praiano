export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/reservations/:id
export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;

    const reservation = await db.reservation.findUnique({
      where: { id: Number(id) },
    });

    if (!reservation) {
      return NextResponse.json(
        { error: "Reserva não encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json(reservation);
  } catch (error) {
    console.error("GET RESERVATION ERROR:", error);
    return NextResponse.json(
      { error: "Erro ao buscar reserva." },
      { status: 500 }
    );
  }
}

// DELETE /api/reservations/:id
export async function DELETE(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;

    const reservation = await db.reservation.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      message: "Reserva removida com sucesso.",
      reservation,
    });
  } catch (error) {
    console.error("DELETE RESERVATION ERROR:", error);
    return NextResponse.json(
      { error: "Erro ao remover reserva." },
      { status: 500 }
    );
  }
}

// PUT /api/reservations/:id
export async function PUT(
  req: Request,
  context: { params: { id: string } }
) {
  try {
    const { id } = context.params;
    const body = await req.json();

    const { date, time_start, time_end, name, phone, qtd_people } = body;

    const updated = await db.reservation.update({
      where: { id: Number(id) },
      data: {
        date,
        time_start,
        time_end,
        name,
        phone,
        qtd_people,
      },
    });

    return NextResponse.json({
      message: "Reserva atualizada com sucesso.",
      reservation: updated,
    });
  } catch (error) {
    console.error("UPDATE RESERVATION ERROR:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar reserva." },
      { status: 500 }
    );
  }
}
