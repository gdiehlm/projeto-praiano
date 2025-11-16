export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const courts = await db.court.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json(courts)
  } catch (error) {
    console.error('Error fetching courts:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar quadras' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: 'Nome da quadra é obrigatório' },
        { status: 400 }
      )
    }

    const court = await db.court.create({
      data: {
        name,
        description: description || null
      }
    })

    return NextResponse.json(court)
  } catch (error) {
    console.error('Error creating court:', error)
    return NextResponse.json(
      { error: 'Erro ao criar quadra' },
      { status: 500 }
    )
  }
}