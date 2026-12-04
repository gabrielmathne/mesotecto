import { PrismaClient, Perfil } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Regioes sismicamente relevantes (limites aproximados, para filtros e alertas)
const regioes = [
  { nome: 'Brasil', descricao: 'Território brasileiro (sismicidade intraplaca)', latMin: -34, latMax: 5.5, lonMin: -74, lonMax: -34 },
  { nome: 'Andes', descricao: 'Zona de subducção da placa de Nazca (Chile, Peru, Equador)', latMin: -56, latMax: 2, lonMin: -82, lonMax: -64 },
  { nome: 'Japão', descricao: 'Arco do Japão, Anel de Fogo do Pacífico', latMin: 24, latMax: 46, lonMin: 122, lonMax: 149 },
  { nome: 'Indonésia', descricao: 'Arco de Sunda e Molucas', latMin: -11, latMax: 6, lonMin: 95, lonMax: 141 },
  { nome: 'Califórnia', descricao: 'Falha de San Andreas e região', latMin: 32, latMax: 42, lonMin: -125, lonMax: -114 },
  { nome: 'Mediterrâneo', descricao: 'Itália, Grécia e Turquia', latMin: 30, latMax: 46, lonMin: 6, lonMax: 45 },
];

async function main() {
  for (const r of regioes) {
    await prisma.regiao.upsert({ where: { nome: r.nome }, update: r, create: r });
  }

  const email = process.env.ADMIN_EMAIL;
  const senha = process.env.ADMIN_SENHA;
  if (email && senha) {
    await prisma.usuario.upsert({
      where: { email },
      update: {},
      create: { nome: 'Administrador', email, senhaHash: await bcrypt.hash(senha, 10), perfil: Perfil.ADMIN },
    });
  }
  console.log(`Seed concluido: ${regioes.length} regioes${email ? ' e usuario admin' : ''}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
