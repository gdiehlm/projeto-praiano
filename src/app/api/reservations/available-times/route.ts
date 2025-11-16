export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * Gera todos os horários possíveis de 30 em 30 minutos.
 */
function getAllPossibleTimes() {
  const times: string[] = [];
  const startHour = 8;
  const endHour = 22;

  for (let h = startHour; h <= endHour; h++) {
    for (let m of [0, 30]) {
      const time = `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
      times.push(time);
    }
  }

  return times;
}

export async function GET() {
  try {
    const allTimes = getAllPossibleTimes();

    const reservations = await db.reservation.findMany({
      select: {
        time_start: true,
        time_end: true,
      },
    });

    const reservedTimes = new Set<string>();

    for (const reservation of reservations) {
      const start = reservation.time_start;
      const end = reservation.time_end;

      const startHour = Number(start.split(":")[0]);
      const startMinute = Number(start.split(":")[1]);
      const endHour = Number(end.split(":")[0]);
      const endMinute = Number(end.split(":")[1]);

      const startTotal = startHour * 60 + startMinute;
      const endTotal = endHour * 60 + endMinute;

      for (let t = startTotal; t < endTotal; t += 30) {
        const h = Math.floor(t / 60);
        const m = t % 60;

        const time = `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
        reservedTimes.add(time);
      }
    }

    const availableTimes = allTimes.filter((t) => !reservedTimes.has(t));

    return NextResponse.json({ availableTimes });
  } catch (error) {
    console.error("AVAILABLE TIMES API ERROR:", error);
    return NextResponse.json(
      { error: "Erro ao obter horários disponíveis." },
      { status: 500 }
    );
  }
}
