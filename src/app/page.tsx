'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Clock, Users, Trophy, Menu, X, LogIn, UserPlus, Settings, Loader2, CheckCircle, XCircle, Edit, Trash2 } from 'lucide-react'

// Estado global para armazenar dados
interface User {
  id: string
  email: string
  name?: string
  phone?: string
  isAdmin: boolean
}

interface Reservation {
  id: string
  userId: string
  courtId: string
  sportId: string
  date: string
  startTime: string
  endTime: string
  status: 'pending' | 'confirmed' | 'cancelled'
  notes?: string
  createdAt: string
}

interface Court {
  id: string
  name: string
  description?: string
  isActive: boolean
}

interface Sport {
  id: string
  name: string
  description?: string
  isActive: boolean
}

// Estado global simulado
let globalUsers: User[] = [
  { id: '1', email: 'admin@praiano.com', name: 'Administrador', isAdmin: true }
]

let globalReservations: Reservation[] = [
  {
    id: '1',
    userId: '2',
    courtId: '1',
    sportId: '1',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    userId: '3',
    courtId: '1',
    sportId: '2',
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '11:00',
    status: 'pending',
    createdAt: new Date().toISOString()
  }
]

const globalCourts: Court[] = [
  { id: '1', name: 'Quadra Coberta', description: 'Quadra coberta com proteção contra chuva', isActive: true },
  { id: '2', name: 'Quadra Aberta', description: 'Quadra aberta com ventilação natural', isActive: true }
]

const globalSports: Sport[] = [
  { id: '1', name: 'Vôlei de Praia', description: 'O esporte mais popular na areia', isActive: true },
  { id: '2', name: 'Futevôlei', description: 'Combinação de futebol e vôlei', isActive: true },
  { id: '3', name: 'Beach Tênis', description: 'Tênis adaptado para a areia', isActive: true }
]

// Componente de Formulário de Reserva
function ReservationForm({ userId, onReservationCreated }: { userId: string; onReservationCreated: () => void }) {
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedCourt, setSelectedCourt] = useState('')
  const [selectedSport, setSelectedSport] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [duration, setDuration] = useState('60')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const timeSlots = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
    '20:00', '21:00', '22:00'
  ]

  const getAvailableTimes = () => {
    if (!selectedDate || !selectedCourt) return []
    
    const courtReservations = globalReservations.filter(res => 
      res.courtId === selectedCourt && 
      res.date === selectedDate && 
      res.status !== 'cancelled'
    )
    
    return timeSlots.filter(time => {
      return !courtReservations.some(res => {
        return res.startTime === time
      })
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    if (!selectedDate || !selectedCourt || !selectedSport || !selectedTime) {
      setError('Preencha todos os campos obrigatórios')
      setLoading(false)
      return
    }

    // Verificar se o horário ainda está disponível
    const isTimeAvailable = getAvailableTimes().includes(selectedTime)
    if (!isTimeAvailable) {
      setError('Este horário não está mais disponível')
      setLoading(false)
      return
    }

    // Criar reserva
    const newReservation: Reservation = {
      id: Date.now().toString(),
      userId,
      courtId: selectedCourt,
      sportId: selectedSport,
      date: selectedDate,
      startTime: selectedTime,
      endTime: calculateEndTime(selectedTime, duration),
      status: 'pending',
      notes: notes || undefined,
      createdAt: new Date().toISOString()
    }

    // Adicionar ao estado global
    globalReservations.push(newReservation)

    // Simular API call
    setTimeout(() => {
      setSuccess('Reserva realizada com sucesso! Aguardando confirmação.')
      onReservationCreated()
      
      // Reset form
      setSelectedDate('')
      setSelectedCourt('')
      setSelectedSport('')
      setSelectedTime('')
      setDuration('60')
      setNotes('')
      setLoading(false)
    }, 1500)
  }

  const calculateEndTime = (startTime: string, durationMinutes: string) => {
    const [hours, minutes] = startTime.split(':').map(Number)
    const totalMinutes = hours * 60 + minutes + parseInt(durationMinutes)
    const endHours = Math.floor(totalMinutes / 60)
    const endMinutes = totalMinutes % 60
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`
  }

  const availableTimes = getAvailableTimes()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Nova Reserva
        </CardTitle>
        <CardDescription>
          Preencha os dados para reservar sua quadra
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Data */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Data *</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-2 border rounded-md"
                required
              />
            </div>

            {/* Quadra */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Quadra *</label>
              <select
                value={selectedCourt}
                onChange={(e) => setSelectedCourt(e.target.value)}
                className="w-full p-2 border rounded-md"
                required
              >
                <option value="">Selecione a quadra</option>
                {globalCourts.map((court) => (
                  <option key={court.id} value={court.id}>
                    {court.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {/* Esporte */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Esporte *</label>
              <select
                value={selectedSport}
                onChange={(e) => setSelectedSport(e.target.value)}
                className="w-full p-2 border rounded-md"
                required
              >
                <option value="">Selecione o esporte</option>
                {globalSports.map((sport) => (
                  <option key={sport.id} value={sport.id}>
                    {sport.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Horário */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Horário *</label>
              <select
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full p-2 border rounded-md"
                required
                disabled={!selectedDate || !selectedCourt}
              >
                <option value="">
                  {selectedDate && selectedCourt ? 'Selecione o horário' : 'Selecione data e quadra'}
                </option>
                {availableTimes.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
              {selectedDate && selectedCourt && availableTimes.length === 0 && (
                <p className="text-xs text-red-500">Nenhum horário disponível para esta data/quadra</p>
              )}
            </div>

            {/* Duração */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Duração</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                <option value="60">60 minutos</option>
                <option value="90">90 minutos</option>
                <option value="120">120 minutos</option>
              </select>
            </div>
          </div>

          {/* Observações */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Observações</label>
            <textarea
              placeholder="Alguma observação especial?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full p-2 border rounded-md"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="text-sm text-blue-600 bg-blue-50 p-3 rounded">
              {success}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              'Confirmar Reserva'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

// Componente de Grade de Horários
function CourtSchedule() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedCourt, setSelectedCourt] = useState('all')

  const timeSlots = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
    '20:00', '21:00', '22:00'
  ]

  const getReservationForTime = (time: string, courtId: string) => {
    return globalReservations.find(res => {
      if (res.courtId !== courtId || res.date !== selectedDate || res.status === 'cancelled') return false
      return res.startTime === time
    })
  }

  const getReservationDetails = (reservation: Reservation) => {
    const court = globalCourts.find(c => c.id === reservation.courtId)
    const sport = globalSports.find(s => s.id === reservation.sportId)
    const user = globalUsers.find(u => u.id === reservation.userId)
    
    return {
      court: court || { name: 'Quadra não encontrada' },
      sport: sport || { name: 'Esporte não encontrado' },
      user: user || { name: 'Usuário não encontrado', email: '' }
    }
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

  const filteredCourts = selectedCourt === 'all' ? globalCourts : globalCourts.filter(c => c.id === selectedCourt)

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
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-2 border rounded-md"
              />
            </div>

            {/* Filtro de Quadra */}
            <div className="w-full sm:w-48">
              <select
                value={selectedCourt}
                onChange={(e) => setSelectedCourt(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                <option value="all">Todas as quadras</option>
                {globalCourts.map((court) => (
                  <option key={court.id} value={court.id}>
                    {court.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Header com nomes das quadras */}
              <div className="grid gap-4 mb-4" style={{ gridTemplateColumns: `80px repeat(${filteredCourts.length}, 1fr)` }}>
                <div className="text-sm font-medium text-gray-600">Horário</div>
                {filteredCourts.map((court) => (
                  <div key={court.id} className="text-center">
                    <div className="font-medium">{court.name}</div>
                    {court.description && (
                      <div className="text-xs text-gray-500">{court.description}</div>
                    )}
                  </div>
                ))}
              </div>

              {/* Linhas de horário */}
              <div className="space-y-2">
                {timeSlots.map((time) => (
                  <div key={time} className="grid gap-2" style={{ gridTemplateColumns: `80px repeat(${filteredCourts.length}, 1fr)` }}>
                    <div className="text-sm font-medium text-gray-600 py-3">
                      {time}
                    </div>
                    {filteredCourts.map((court) => {
                      const reservation = getReservationForTime(time, court.id)
                      const details = reservation ? getReservationDetails(reservation) : null
                      
                      return (
                        <div key={`${court.id}-${time}`} className="px-2">
                          {reservation && details ? (
                            <div className="bg-gray-50 border rounded-lg p-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium">{details.sport.name}</span>
                                <span className={`text-xs px-2 py-1 rounded ${getStatusColor(reservation.status)}`}>
                                  {getStatusText(reservation.status)}
                                </span>
                              </div>
                              <div className="text-xs text-gray-600">
                                <div>{details.user.name}</div>
                                <div>{details.user.email}</div>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                              <div className="text-sm text-blue-700 font-medium">Disponível</div>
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
              <div className="w-4 h-4 bg-blue-50 border border-blue-200 rounded"></div>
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
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Componente de Painel Administrativo
function AdminPanel() {
  const [activeTab, setActiveTab] = useState('reservations')
  const [editingReservation, setEditingReservation] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    date: '',
    startTime: '',
    endTime: '',
    notes: ''
  })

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

  const updateReservationStatus = (reservationId: string, newStatus: 'confirmed' | 'cancelled') => {
    const reservation = globalReservations.find(r => r.id === reservationId)
    if (reservation) {
      reservation.status = newStatus
      // Forçar re-renderização
      setActiveTab(prev => prev)
    }
  }

  const deleteReservation = (reservationId: string) => {
    const index = globalReservations.findIndex(r => r.id === reservationId)
    if (index > -1) {
      globalReservations.splice(index, 1)
      // Forçar re-renderização
      setActiveTab(prev => prev)
    }
  }

  const startEditReservation = (reservation: Reservation) => {
    setEditingReservation(reservation.id)
    setEditForm({
      date: reservation.date,
      startTime: reservation.startTime,
      endTime: reservation.endTime,
      notes: reservation.notes || ''
    })
  }

  const saveEditReservation = (reservationId: string) => {
    const reservation = globalReservations.find(r => r.id === reservationId)
    if (reservation) {
      reservation.date = editForm.date
      reservation.startTime = editForm.startTime
      reservation.endTime = editForm.endTime
      reservation.notes = editForm.notes || undefined
      setEditingReservation(null)
      // Forçar re-renderização
      setActiveTab(prev => prev)
    }
  }

  const cancelEdit = () => {
    setEditingReservation(null)
    setEditForm({
      date: '',
      startTime: '',
      endTime: '',
      notes: ''
    })
  }

  const getReservationDetails = (reservation: Reservation) => {
    const court = globalCourts.find(c => c.id === reservation.courtId)
    const sport = globalSports.find(s => s.id === reservation.sportId)
    const user = globalUsers.find(u => u.id === reservation.userId)
    
    return {
      court: court || { name: 'Quadra não encontrada' },
      sport: sport || { name: 'Esporte não encontrado' },
      user: user || { name: 'Usuário não encontrado', email: '' }
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Reservas</p>
                <p className="text-2xl font-bold">{globalReservations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Usuários</p>
                <p className="text-2xl font-bold">{globalUsers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Trophy className="h-8 w-8 text-cyan-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Quadras</p>
                <p className="text-2xl font-bold">{globalCourts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-blue-800" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold">
                  {globalReservations.filter(r => r.status === 'pending').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="reservations">Reservas</TabsTrigger>
          <TabsTrigger value="courts">Quadras</TabsTrigger>
          <TabsTrigger value="sports">Esportes</TabsTrigger>
          <TabsTrigger value="users">Usuários</TabsTrigger>
        </TabsList>

        <TabsContent value="reservations">
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Reservas</CardTitle>
              <CardDescription>Visualize e gerencie todas as reservas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {globalReservations.map((reservation) => {
                  const details = getReservationDetails(reservation)
                  return (
                    <div key={reservation.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium">{details.court.name}</span>
                            <span className={`px-2 py-1 rounded text-xs ${getStatusColor(reservation.status)}`}>
                              {getStatusText(reservation.status)}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div>Esporte: {details.sport.name}</div>
                            <div>Cliente: {details.user.name} ({details.user.email})</div>
                            <div>
                              Horário: {reservation.date} das {reservation.startTime} às {reservation.endTime}
                            </div>
                            {editingReservation === reservation.id ? (
                              <div className="mt-3 space-y-2">
                                <div>
                                  <label className="text-xs font-medium">Data:</label>
                                  <input
                                    type="date"
                                    value={editForm.date}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, date: e.target.value }))}
                                    className="w-full p-1 border rounded text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs font-medium">Início:</label>
                                  <input
                                    type="time"
                                    value={editForm.startTime}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, startTime: e.target.value }))}
                                    className="w-full p-1 border rounded text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs font-medium">Fim:</label>
                                  <input
                                    type="time"
                                    value={editForm.endTime}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, endTime: e.target.value }))}
                                    className="w-full p-1 border rounded text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs font-medium">Observações:</label>
                                  <textarea
                                    value={editForm.notes}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
                                    className="w-full p-1 border rounded text-sm"
                                    rows={2}
                                  />
                                </div>
                              </div>
                            ) : (
                              <>
                                {reservation.notes && (
                                  <div>Observações: {reservation.notes}</div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {editingReservation === reservation.id ? (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => saveEditReservation(reservation.id)}
                              >
                                Salvar
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={cancelEdit}
                              >
                                Cancelar
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => startEditReservation(reservation)}
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Editar
                              </Button>
                              {reservation.status === 'pending' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => updateReservationStatus(reservation.id, 'confirmed')}
                                  >
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Confirmar
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => updateReservationStatus(reservation.id, 'cancelled')}
                                  >
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Cancelar
                                  </Button>
                                </>
                              )}
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => deleteReservation(reservation.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Excluir
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courts">
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Quadras</CardTitle>
              <CardDescription>Visualize as quadras disponíveis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {globalCourts.map((court) => (
                  <div key={court.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">{court.name}</div>
                      {court.description && (
                        <div className="text-sm text-gray-600">{court.description}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Ativa</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sports">
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Esportes</CardTitle>
              <CardDescription>Visualize os esportes disponíveis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {globalSports.map((sport) => (
                  <div key={sport.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">{sport.name}</div>
                      {sport.description && (
                        <div className="text-sm text-gray-600">{sport.description}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Ativo</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Usuários</CardTitle>
              <CardDescription>Visualize todos os usuários cadastrados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {globalUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">{user.name || user.email}</div>
                      <div className="text-sm text-gray-600">{user.email}</div>
                      {user.phone && (
                        <div className="text-sm text-gray-600">{user.phone}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs ${user.isAdmin ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                        {user.isAdmin ? 'Administrador' : 'Usuário'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Componente de Login
function LoginForm({ onSuccess, onClose }: { onSuccess: (user: User) => void; onClose: () => void }) {
  const [isLogin, setIsLogin] = useState(true)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [registerData, setRegisterData] = useState({ 
    email: '', 
    password: '', 
    confirmPassword: '', 
    name: '', 
    phone: '' 
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    if (!loginData.email || !loginData.password) {
      setError('Preencha todos os campos')
      setLoading(false)
      return
    }

    // Simular API call
    setTimeout(() => {
      const user = globalUsers.find(u => u.email === loginData.email)
      
      if (!user) {
        setError('Usuário não encontrado')
        setLoading(false)
        return
      }

      // Aceitar qualquer senha para simplificação
      onSuccess(user)
      setLoading(false)
    }, 1000)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    if (!registerData.email || !registerData.password || !registerData.name) {
      setError('Preencha todos os campos obrigatórios')
      setLoading(false)
      return
    }

    if (registerData.password !== registerData.confirmPassword) {
      setError('As senhas não coincidem')
      setLoading(false)
      return
    }

    if (registerData.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres')
      setLoading(false)
      return
    }

    // Verificar se email já existe
    if (globalUsers.some(u => u.email === registerData.email)) {
      setError('Este email já está cadastrado')
      setLoading(false)
      return
    }

    // Criar novo usuário
    const newUser: User = {
      id: Date.now().toString(),
      email: registerData.email,
      name: registerData.name,
      phone: registerData.phone || undefined,
      isAdmin: false
    }

    globalUsers.push(newUser)

    // Simular API call
    setTimeout(() => {
      onSuccess(newUser)
      setLoading(false)
    }, 1000)
  }

  return (
    <div className="space-y-4">
      <div className="flex border-b">
        <button
          className={`flex-1 pb-2 ${isLogin ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
          onClick={() => setIsLogin(true)}
        >
          Entrar
        </button>
        <button
          className={`flex-1 pb-2 ${!isLogin ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'}`}
          onClick={() => setIsLogin(false)}
        >
          Cadastrar
        </button>
      </div>

      {isLogin ? (
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              placeholder="seu@email.com"
              value={loginData.email}
              onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Senha</label>
            <input
              type="password"
              placeholder="••••••••"
              value={loginData.password}
              onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
          <div className="text-xs text-gray-500 text-center">
            Dica: use admin@praiano.com para acesso admin
          </div>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Nome *</label>
            <input
              type="text"
              placeholder="Seu nome"
              value={registerData.name}
              onChange={(e) => setRegisterData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email *</label>
            <input
              type="email"
              placeholder="seu@email.com"
              value={registerData.email}
              onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Telefone</label>
            <input
              type="tel"
              placeholder="(11) 99999-9999"
              value={registerData.phone}
              onChange={(e) => setRegisterData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Senha *</label>
            <input
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={registerData.password}
              onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Confirmar Senha *</label>
            <input
              type="password"
              placeholder="Confirme sua senha"
              value={registerData.confirmPassword}
              onChange={(e) => setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
              {error}
            </div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar Conta'}
          </Button>
        </form>
      )}
    </div>
  )
}

// Componente Principal
export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [showLogin, setShowLogin] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser)
        setCurrentUser(user)
      } catch (error) {
        console.error('Error parsing stored user:', error)
      }
    }
  }, [])

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem('user')
  }

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user)
    localStorage.setItem('user', JSON.stringify(user))
    setShowLogin(false)
  }

  const handleReservationCreated = () => {
    // Forçar re-renderização dos componentes
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-12 h-12 flex items-center justify-center">
                  <img 
                    src="/logo-praiano.jpg" 
                    alt="Logo Praiano" 
                    className="w-full h-full object-contain rounded-lg shadow-lg"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMjQgMjQiIGZpbGw9Im5vbmUiPjxyZWN0IHg9IjEyIiB5PSIxMiIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiIHI9IjEwIiBmaWxsPSJjdXJyZW50Q29sb3IiIHN0cm9rZT0iMiIvPjwvc3ZnPg=='
                    }}
                  />
                </div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 text-transparent bg-clip-text">Praiano</h1>
              </div>
              <span className="hidden sm:inline text-sm text-blue-600 font-medium">Quadras de Areia</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-4">
              {currentUser ? (
                <>
                  <span className="text-sm text-gray-700">
                    Olá, {currentUser.name || currentUser.email}
                  </span>
                  {currentUser.isAdmin && (
                    <Button variant="outline" size="sm">
                      <Settings className="w-4 h-4 mr-2" />
                      Admin
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Sair
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={() => setShowLogin(true)}>
                    <LogIn className="w-4 h-4 mr-2" />
                    Entrar
                  </Button>
                  <Button size="sm" onClick={() => setShowLogin(true)}>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Cadastrar
                  </Button>
                </>
              )}
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t">
              {currentUser ? (
                <div className="space-y-2">
                  <p className="text-sm text-gray-700 px-4">
                    Olá, {currentUser.name || currentUser.email}
                  </p>
                  {currentUser.isAdmin && (
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <Settings className="w-4 h-4 mr-2" />
                      Admin
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="w-full" onClick={handleLogout}>
                    Sair
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full" onClick={() => setShowLogin(true)}>
                    <LogIn className="w-4 h-4 mr-2" />
                    Entrar
                  </Button>
                  <Button size="sm" className="w-full" onClick={() => setShowLogin(true)}>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Cadastrar
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Bem-vindo ao Praiano
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Reserve suas quadras de areia para vôlei de praia, futevôlei e beach tênis. 
            Duas quadras disponíveis para diversão e esporte!
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-yellow-600" />
              </div>
              <CardTitle>Reserva Fácil</CardTitle>
              <CardDescription>
                Escolha data, horário e esporte em poucos cliques
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>Horários Flexíveis</CardTitle>
              <CardDescription>
                Múltiplos horários disponíveis durante todo o dia
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-cyan-600" />
              </div>
              <CardTitle>Múltiplos Esportes</CardTitle>
              <CardDescription>
                Vôlei de praia, futevôlei e beach tênis
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="reservas" className="space-y-6" key={refreshKey}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="reservas">Fazer Reserva</TabsTrigger>
            <TabsTrigger value="horarios">Horários Disponíveis</TabsTrigger>
            {currentUser?.isAdmin && (
              <TabsTrigger value="admin">Administração</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="reservas">
            <Card>
              <CardHeader>
                <CardTitle>Fazer uma Reserva</CardTitle>
                <CardDescription>
                  {currentUser 
                    ? "Preencha os dados abaixo para reservar sua quadra"
                    : "Faça login para poder fazer uma reserva"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {currentUser ? (
                  <ReservationForm 
                    userId={currentUser.id} 
                    onReservationCreated={handleReservationCreated}
                  />
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">
                      Você precisa estar logado para fazer uma reserva
                    </p>
                    <Button onClick={() => setShowLogin(true)}>
                      Fazer Login
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="horarios">
            <CourtSchedule />
          </TabsContent>

          {currentUser?.isAdmin && (
            <TabsContent value="admin">
              <AdminPanel />
            </TabsContent>
          )}
        </Tabs>
      </main>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Login / Cadastro</h3>
              <button
                onClick={() => setShowLogin(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <LoginForm 
              onSuccess={handleLoginSuccess} 
              onClose={() => setShowLogin(false)} 
            />
          </div>
        </div>
      )}
    </div>
  )
}