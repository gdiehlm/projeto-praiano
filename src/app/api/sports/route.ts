export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const sports = await db.sport.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json(sports)
  } catch (error) {
    console.error('Error fetching sports:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar esportes' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: 'Nome do esporte é obrigatório' },
        { status: 400 }
      )
    }

    const sport = await db.sport.create({
      data: {
        name,
        description: description || null
      }
    })

    return NextResponse.json(sport)
  } catch (error) {
    console.error('Error creating sport:', error)
    return NextResponse.json(
      { error: 'Erro ao criar esporte' },
      { status: 500 }
    )
  }
}