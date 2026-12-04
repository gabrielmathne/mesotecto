-- CreateEnum
CREATE TYPE "Perfil" AS ENUM ('USUARIO', 'ADMIN');

-- CreateEnum
CREATE TYPE "StatusSincronizacao" AS ENUM ('SUCESSO', 'ERRO');

-- CreateTable
CREATE TABLE "tbl_001_usuarios" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "perfil" "Perfil" NOT NULL DEFAULT 'USUARIO',
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tbl_001_usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_002_sismos" (
    "id" SERIAL NOT NULL,
    "usgs_id" TEXT NOT NULL,
    "magnitude" DOUBLE PRECISION NOT NULL,
    "tipo_magnitude" TEXT,
    "local" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "profundidade_km" DOUBLE PRECISION NOT NULL,
    "data_hora" TIMESTAMP(3) NOT NULL,
    "tsunami" BOOLEAN NOT NULL DEFAULT false,
    "url" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tbl_002_sismos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_003_regioes" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "lat_min" DOUBLE PRECISION NOT NULL,
    "lat_max" DOUBLE PRECISION NOT NULL,
    "lon_min" DOUBLE PRECISION NOT NULL,
    "lon_max" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "tbl_003_regioes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_004_alertas" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "regiao_id" INTEGER,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "raio_km" DOUBLE PRECISION,
    "magnitude_min" DOUBLE PRECISION NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tbl_004_alertas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_005_favoritos" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "sismo_id" INTEGER NOT NULL,
    "anotacao" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tbl_005_favoritos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_006_notificacoes" (
    "id" SERIAL NOT NULL,
    "alerta_id" INTEGER NOT NULL,
    "sismo_id" INTEGER NOT NULL,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tbl_006_notificacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tbl_007_sincronizacoes" (
    "id" SERIAL NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fim" TIMESTAMP(3),
    "importados" INTEGER NOT NULL DEFAULT 0,
    "status" "StatusSincronizacao" NOT NULL,
    "mensagem_erro" TEXT,

    CONSTRAINT "tbl_007_sincronizacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tbl_001_usuarios_email_key" ON "tbl_001_usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_002_sismos_usgs_id_key" ON "tbl_002_sismos"("usgs_id");

-- CreateIndex
CREATE INDEX "tbl_002_sismos_data_hora_idx" ON "tbl_002_sismos"("data_hora");

-- CreateIndex
CREATE INDEX "tbl_002_sismos_magnitude_idx" ON "tbl_002_sismos"("magnitude");

-- CreateIndex
CREATE INDEX "tbl_002_sismos_latitude_longitude_idx" ON "tbl_002_sismos"("latitude", "longitude");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_003_regioes_nome_key" ON "tbl_003_regioes"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_005_favoritos_usuario_id_sismo_id_key" ON "tbl_005_favoritos"("usuario_id", "sismo_id");

-- CreateIndex
CREATE UNIQUE INDEX "tbl_006_notificacoes_alerta_id_sismo_id_key" ON "tbl_006_notificacoes"("alerta_id", "sismo_id");

-- AddForeignKey
ALTER TABLE "tbl_004_alertas" ADD CONSTRAINT "tbl_004_alertas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "tbl_001_usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_004_alertas" ADD CONSTRAINT "tbl_004_alertas_regiao_id_fkey" FOREIGN KEY ("regiao_id") REFERENCES "tbl_003_regioes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_005_favoritos" ADD CONSTRAINT "tbl_005_favoritos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "tbl_001_usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_005_favoritos" ADD CONSTRAINT "tbl_005_favoritos_sismo_id_fkey" FOREIGN KEY ("sismo_id") REFERENCES "tbl_002_sismos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_006_notificacoes" ADD CONSTRAINT "tbl_006_notificacoes_alerta_id_fkey" FOREIGN KEY ("alerta_id") REFERENCES "tbl_004_alertas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tbl_006_notificacoes" ADD CONSTRAINT "tbl_006_notificacoes_sismo_id_fkey" FOREIGN KEY ("sismo_id") REFERENCES "tbl_002_sismos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
