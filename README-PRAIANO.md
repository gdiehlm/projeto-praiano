# Sistema Praiano - Gerenciamento de Quadras de Areia

Sistema completo para gerenciamento de reservas de quadras de areia, desenvolvido com Next.js 15, TypeScript, Prisma e shadcn/ui.

## 🏖️ Funcionalidades

### Para Usuários
- ✅ Cadastro e login
- ✅ Visualização de horários disponíveis
- ✅ Reserva de quadras por data, horário e esporte
- ✅ Escolha entre Vôlei de Praia, Futevôlei e Beach Tênis
- ✅ Interface responsiva e intuitiva

### Para Administradores
- ✅ Painel administrativo completo
- ✅ Gestão de reservas (confirmar/cancelar)
- ✅ Cadastro de quadras
- ✅ Cadastro de esportes
- ✅ Visualização de todos os usuários
- ✅ Dashboard com estatísticas

## 🚀 Como Começar

### 1. Acesso ao Sistema
- **URL**: http://localhost:3000
- **Login Admin**: admin@praiano.com (senha: qualquer)

### 2. Primeiros Passos

#### Como Administrador:
1. Faça login com o email `admin@praiano.com`
2. Acesse a aba "Administração" 
3. Configure as quadras e esportes conforme necessário
4. Gerencie as reservas que chegarem

#### Como Usuário:
1. Clique em "Cadastrar" para criar uma conta
2. Preencha nome, email e telefone
3. Faça login com suas credenciais
4. Na aba "Fazer Reserva", selecione:
   - Data desejada
   - Quadra (Quadra 1 ou Quadra 2)
   - Esporte (Vôlei, Futevôlei ou Beach Tênis)
   - Horário disponível
   - Duração (60, 90 ou 120 minutos)
5. Confirme a reserva

### 3. Visualização de Horários
- Acesse a aba "Horários Disponíveis"
- Selecione a data e a quadra desejada
- Visualize todos os horários e status das reservas
- Horários em verde estão disponíveis
- Horários em cinza já estão reservados

## 📋 Estrutura do Sistema

### Modelos de Dados
- **Users**: Usuários do sistema (admin e clientes)
- **Courts**: Quadras disponíveis para reserva
- **Sports**: Esportes praticáveis nas quadras
- **Reservations**: Reservas com status, horários e detalhes

### Status das Reservas
- **pending**: Aguardando confirmação
- **confirmed**: Reserva confirmada
- **cancelled**: Reserva cancelada

### APIs Disponíveis
- `POST /api/auth/login` - Autenticação
- `POST /api/auth/register` - Cadastro
- `GET/POST /api/courts` - Gestão de quadras
- `GET/POST /api/sports` - Gestão de esportes
- `GET/POST /api/reservations` - Gestão de reservas
- `GET /api/reservations/available-times` - Horários disponíveis
- `GET /api/users` - Lista de usuários

## 🎯 Regras de Negócio

1. **Horários de Funcionamento**: 06:00 às 22:00
2. **Conflito de Reservas**: Sistema impede reservas no mesmo horário/mesma quadra
3. **Validações**: Email único, senhas mínimas, campos obrigatórios
4. **Permissões**: Apenas admins podem confirmar/cancelar reservas

## 🛠️ Tecnologias Utilizadas

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: SQLite com Prisma ORM
- **State Management**: Zustand
- **Icons**: Lucide React

## 📝 Observações

- O sistema usa autenticação simplificada (sem hash de senha para demonstração)
- Dados são persistidos em banco SQLite local
- Interface totalmente responsiva para mobile e desktop
- Componentes reutilizáveis com shadcn/ui

## 🔧 Desenvolvimento

Para rodar o projeto em desenvolvimento:
```bash
npm run dev
```

Para verificar qualidade do código:
```bash
npm run lint
```

Para atualizar o banco de dados:
```bash
npm run db:push
```

Para popular dados iniciais:
```bash
npx tsx seed.ts
```

---

Sistema desenvolvido para gerenciar eficientemente as reservas do espaço "Praiano", oferecendo uma experiência completa tanto para administradores quanto para clientes.