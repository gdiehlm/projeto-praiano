export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    if (!id) {
      return NextResponse.json({ error: "ID inválido" }, { status: 400 })
    }

    const { isActive } = await request.json()

    const court = await db.court.update({
      where: { id },
      data: { isActive }
    })

    return NextResponse.json(court)
  } catch (error) {
    console.error('Error updating court:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar quadra' },
      { status: 500 }
    )
  }
}

// Fallbacks obrigatórios para evitar erro no build
export function GET() {
  return NextResponse.json(
    { error: "GET não suportado" },
    { status: 405 }
  );
}

export function POST() {
  return NextResponse.json(
    { error: "POST não suportado" },
    { status: 405 }
  );
}
