'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { CalendarIcon, Clock, Users, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Court {
  id: string
  name: string
  description?: string
}

interface Reservation {
  id: string
  court: Court
  sport: { name: string }
  user: { name: string; email: string }
  startTime: string
  endTime: string
  status: string
}

export function CourtSchedule() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedCourt, setSelectedCourt] = useState<string>('all')
  const [courts, setCourts] = useState<Court[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(false)

  const timeSlots = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
    '20:00', '21:00', '22:00'
  ]

  useEffect(() => {
    fetchCourts()
  }, [])

  useEffect(() => {
    fetchReservations()
  }, [selectedDate, selectedCourt])

  const fetchCourts = async () => {
    try {
      const response = await fetch('/api/courts')
      if (response.ok) {
        const data = await response.json()
        setCourts(data)
      }
    } catch (error) {
      console.error('Error fetching courts:', error)
    }
  }

  const fetchReservations = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        date: selectedDate.toISOString(),
      })
      
      if (selectedCourt !== 'all') {
        params.append('courtId', selectedCourt)
      }

      const response = await fetch(`/api/reservations?${params}`)
      if (response.ok) {
        const data = await response.json()
        setReservations(data)
      }
    } catch (error) {
      console.error('Error fetching reservations:', error)
    } finally {
      setLoading(false)
    }
  }

  const getReservationForTime = (time: string, court: Court) => {
    const reservation = reservations.find(res => {
      if (res.court.id !== court.id) return false
      
      const reservationTime = format(new Date(res.startTime), 'HH:mm')
      return reservationTime === time
    })
    return reservation
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmado'
      case 'pending':
        return 'Pendente'
      case 'cancelled':
        return 'Cancelado'
      default:
        return status
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Horários Disponíveis
          </CardTitle>
          <CardDescription>
            Visualize os horários disponíveis e as reservas já confirmadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            {/* Seletor de Data */}
            <div className="flex-1">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(selectedDate, "PPP", { locale: ptBR })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Filtro de Quadra */}
            <div className="w-full sm:w-48">
              <Select value={selectedCourt} onValueChange={setSelectedCourt}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as quadras" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as quadras</SelectItem>
                  {courts.map((court) => (
                    <SelectItem key={court.id} value={court.id}>
                      {court.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-full">
                {/* Header com nomes das quadras */}
                <div className="grid grid-cols-1 gap-4 mb-4">
                  <div className="grid" style={{ gridTemplateColumns: `80px repeat(${selectedCourt === 'all' ? courts.length : 1}, 1fr)` }}>
                    <div className="text-sm font-medium text-gray-600">Horário</div>
                    {(selectedCourt === 'all' ? courts : courts.filter(c => c.id === selectedCourt)).map((court) => (
                      <div key={court.id} className="text-center">
                        <div className="font-medium">{court.name}</div>
                        {court.description && (
                          <div className="text-xs text-gray-500">{court.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Linhas de horário */}
                <div className="space-y-2">
                  {timeSlots.map((time) => (
                    <div key={time} className="grid" style={{ gridTemplateColumns: `80px repeat(${selectedCourt === 'all' ? courts.length : 1}, 1fr)` }}>
                      <div className="text-sm font-medium text-gray-600 py-3">
                        {time}
                      </div>
                      {(selectedCourt === 'all' ? courts : courts.filter(c => c.id === selectedCourt)).map((court) => {
                        const reservation = getReservationForTime(time, court)
                        return (
                          <div key={`${court.id}-${time}`} className="px-2">
                            {reservation ? (
                              <div className="bg-gray-50 border rounded-lg p-3">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-sm font-medium">{reservation.sport.name}</span>
                                  <Badge className={getStatusColor(reservation.status)}>
                                    {getStatusText(reservation.status)}
                                  </Badge>
                                </div>
                                <div className="text-xs text-gray-600">
                                  <div>{reservation.user.name}</div>
                                  <div>{reservation.user.email}</div>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                                <div className="text-sm text-green-700 font-medium">Disponível</div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {reservations.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-500">
              Nenhuma reserva encontrada para esta data
            </div>
          )}
        </CardContent>
      </Card>

      {/* Legendas */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Legendas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-50 border border-green-200 rounded"></div>
              <span className="text-sm">Horário disponível</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-50 border rounded"></div>
              <span className="text-sm">Horário reservado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-100 rounded"></div>
              <span className="text-sm">Confirmado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-100 rounded"></div>
              <span className="text-sm">Pendente</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-100 rounded"></div>
              <span className="text-sm">Cancelado</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}