export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { isActive } = await request.json()
    const { id } = params

    const sport = await db.sport.update({
      where: { id },
      data: { isActive }
    })

    return NextResponse.json(sport)
  } catch (error) {
    console.error('Error updating sport:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar esporte' },
      { status: 500 }
    )
  }
}