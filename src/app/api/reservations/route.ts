export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const courtId = searchParams.get('courtId')

    let whereClause: any = {}

    if (date) {
      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)

      whereClause.date = {
        gte: startOfDay,
        lte: endOfDay
      }
    }

    if (courtId && courtId !== 'all') {
      whereClause.courtId = courtId
    }

    const reservations = await db.reservation.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        court: true,
        sport: true
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    })

    return NextResponse.json(reservations)
  } catch (error) {
    console.error('Error fetching reservations:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar reservas' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, courtId, sportId, date, startTime, endTime, notes } = await request.json()

    if (!userId || !courtId || !sportId || !date || !startTime || !endTime) {
      return NextResponse.json(
        { error: 'Todos os campos obrigatórios devem ser preenchidos' },
        { status: 400 }
      )
    }

    // Check for conflicting reservations
    const conflictingReservation = await db.reservation.findFirst({
      where: {
        courtId,
        status: { not: 'cancelled' },
        OR: [
          {
            startTime: { lt: new Date(endTime) },
            endTime: { gt: new Date(startTime) }
          }
        ]
      }
    })

    if (conflictingReservation) {
      return NextResponse.json(
        { error: 'Este horário já está reservado para esta quadra' },
        { status: 409 }
      )
    }

    const reservation = await db.reservation.create({
      data: {
        userId,
        courtId,
        sportId,
        date: new Date(date),
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        notes: notes || null
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        court: true,
        sport: true
      }
    })

    return NextResponse.json(reservation)
  } catch (error) {
    console.error('Error creating reservation:', error)
    return NextResponse.json(
      { error: 'Erro ao criar reserva' },
      { status: 500 }
    )
  }
}