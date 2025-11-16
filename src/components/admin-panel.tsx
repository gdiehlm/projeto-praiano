'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Calendar, 
  Trophy, 
  Loader2,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'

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

interface Reservation {
  id: string
  court: Court
  sport: Sport
  user: { name: string; email: string; phone?: string }
  startTime: string
  endTime: string
  status: string
  notes?: string
  totalPrice?: number
  createdAt: string
}

interface User {
  id: string
  email: string
  name?: string
  phone?: string
  isAdmin: boolean
  createdAt: string
}

export function AdminPanel() {
  const [courts, setCourts] = useState<Court[]>([])
  const [sports, setSports] = useState<Sport[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  
  // Form states
  const [newCourt, setNewCourt] = useState({ name: '', description: '' })
  const [newSport, setNewSport] = useState({ name: '', description: '' })
  const [editingCourt, setEditingCourt] = useState<Court | null>(null)
  const [editingSport, setEditingSport] = useState<Sport | null>(null)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    setLoading(true)
    try {
      const [courtsRes, sportsRes, reservationsRes, usersRes] = await Promise.all([
        fetch('/api/courts'),
        fetch('/api/sports'),
        fetch('/api/reservations'),
        fetch('/api/users')
      ])

      if (courtsRes.ok) setCourts(await courtsRes.json())
      if (sportsRes.ok) setSports(await sportsRes.json())
      if (reservationsRes.ok) setReservations(await reservationsRes.json())
      if (usersRes.ok) setUsers(await usersRes.json())
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCourt = async () => {
    try {
      const response = await fetch('/api/courts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourt)
      })
      
      if (response.ok) {
        setNewCourt({ name: '', description: '' })
        fetchAllData()
      }
    } catch (error) {
      console.error('Error creating court:', error)
    }
  }

  const handleCreateSport = async () => {
    try {
      const response = await fetch('/api/sports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSport)
      })
      
      if (response.ok) {
        setNewSport({ name: '', description: '' })
        fetchAllData()
      }
    } catch (error) {
      console.error('Error creating sport:', error)
    }
  }

  const handleUpdateReservationStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      
      if (response.ok) {
        fetchAllData()
      }
    } catch (error) {
      console.error('Error updating reservation:', error)
    }
  }

  const handleToggleCourtStatus = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/courts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      })
      
      if (response.ok) {
        fetchAllData()
      }
    } catch (error) {
      console.error('Error updating court:', error)
    }
  }

  const handleToggleSportStatus = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/sports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      })
      
      if (response.ok) {
        fetchAllData()
      }
    } catch (error) {
      console.error('Error updating sport:', error)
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

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Reservas</p>
                <p className="text-2xl font-bold">{reservations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Usuários</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Trophy className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Quadras</p>
                <p className="text-2xl font-bold">{courts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold">
                  {reservations.filter(r => r.status === 'pending').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="reservations" className="space-y-4">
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
                {reservations.map((reservation) => (
                  <div key={reservation.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">{reservation.court.name}</span>
                          <Badge className={getStatusColor(reservation.status)}>
                            {getStatusText(reservation.status)}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>Esporte: {reservation.sport.name}</div>
                          <div>Cliente: {reservation.user.name} ({reservation.user.email})</div>
                          <div>
                            Horário: {new Date(reservation.startTime).toLocaleString('pt-BR')} - {' '}
                            {new Date(reservation.endTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {reservation.notes && (
                            <div>Observações: {reservation.notes}</div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {reservation.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUpdateReservationStatus(reservation.id, 'confirmed')}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Confirmar
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUpdateReservationStatus(reservation.id, 'cancelled')}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Cancelar
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courts">
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Quadras</CardTitle>
              <CardDescription>Adicione e gerencie as quadras disponíveis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <Input
                    placeholder="Nome da quadra"
                    value={newCourt.name}
                    onChange={(e) => setNewCourt(prev => ({ ...prev, name: e.target.value }))}
                  />
                  <Input
                    placeholder="Descrição (opcional)"
                    value={newCourt.description}
                    onChange={(e) => setNewCourt(prev => ({ ...prev, description: e.target.value }))}
                  />
                  <Button onClick={handleCreateCourt}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar
                  </Button>
                </div>

                <div className="space-y-2">
                  {courts.map((court) => (
                    <div key={court.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{court.name}</div>
                        {court.description && (
                          <div className="text-sm text-gray-600">{court.description}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={court.isActive}
                          onCheckedChange={(checked) => handleToggleCourtStatus(court.id, checked)}
                        />
                        <span className="text-sm text-gray-600">
                          {court.isActive ? 'Ativa' : 'Inativa'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sports">
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Esportes</CardTitle>
              <CardDescription>Adicione e gerencie os esportes disponíveis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <Input
                    placeholder="Nome do esporte"
                    value={newSport.name}
                    onChange={(e) => setNewSport(prev => ({ ...prev, name: e.target.value }))}
                  />
                  <Input
                    placeholder="Descrição (opcional)"
                    value={newSport.description}
                    onChange={(e) => setNewSport(prev => ({ ...prev, description: e.target.value }))}
                  />
                  <Button onClick={handleCreateSport}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar
                  </Button>
                </div>

                <div className="space-y-2">
                  {sports.map((sport) => (
                    <div key={sport.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{sport.name}</div>
                        {sport.description && (
                          <div className="text-sm text-gray-600">{sport.description}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={sport.isActive}
                          onCheckedChange={(checked) => handleToggleSportStatus(sport.id, checked)}
                        />
                        <span className="text-sm text-gray-600">
                          {sport.isActive ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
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
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">{user.name || user.email}</div>
                      <div className="text-sm text-gray-600">{user.email}</div>
                      {user.phone && (
                        <div className="text-sm text-gray-600">{user.phone}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={user.isAdmin ? "default" : "secondary"}>
                        {user.isAdmin ? 'Administrador' : 'Usuário'}
                      </Badge>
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