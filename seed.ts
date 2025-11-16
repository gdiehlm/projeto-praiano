import { db } from './src/lib/db'

async function seed() {
  try {
    console.log('Starting database seeding...')

    // Create admin user
    const adminUser = await db.user.upsert({
      where: { email: 'admin@praiano.com' },
      update: {},
      create: {
        email: 'admin@praiano.com',
        name: 'Administrador Praiano',
        phone: '(11) 99999-9999',
        isAdmin: true
      }
    })
    console.log('Created admin user:', adminUser.email)

    // Create courts
    let court1 = await db.court.findFirst({ where: { name: 'Quadra 1' } })
    if (!court1) {
      court1 = await db.court.create({
        data: {
          name: 'Quadra 1',
          description: 'Quadra principal com melhor iluminação'
        }
      })
    }

    let court2 = await db.court.findFirst({ where: { name: 'Quadra 2' } })
    if (!court2) {
      court2 = await db.court.create({
        data: {
          name: 'Quadra 2',
          description: 'Quadra secundária, ótima para treinos'
        }
      })
    }
    console.log('Created courts:', court1.name, court2.name)

    // Create sports
    let volei = await db.sport.findFirst({ where: { name: 'Vôlei de Praia' } })
    if (!volei) {
      volei = await db.sport.create({
        data: {
          name: 'Vôlei de Praia',
          description: 'O esporte mais popular na areia'
        }
      })
    }

    let futevolei = await db.sport.findFirst({ where: { name: 'Futevôlei' } })
    if (!futevolei) {
      futevolei = await db.sport.create({
        data: {
          name: 'Futevôlei',
          description: 'Combinação de futebol e vôlei'
        }
      })
    }

    let beachTenis = await db.sport.findFirst({ where: { name: 'Beach Tênis' } })
    if (!beachTenis) {
      beachTenis = await db.sport.create({
        data: {
          name: 'Beach Tênis',
          description: 'Tênis adaptado para a areia'
        }
      })
    }
    console.log('Created sports:', volei.name, futevolei.name, beachTenis.name)

    console.log('Database seeding completed successfully!')
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  } finally {
    await db.$disconnect()
  }
}

seed()