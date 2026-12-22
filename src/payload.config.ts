import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { pt } from '@payloadcms/translations/languages/pt'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Episodes } from './collections/Episodes'
import { Events } from './collections/Events'
import { GuestApplications } from './collections/GuestApplications'
import { Media } from './collections/Media'
import { Partners } from './collections/Partners'
import { Posts } from './collections/Posts'
import { TeamMembers } from './collections/TeamMembers'
import { TopicSuggestions } from './collections/TopicSuggestions'
import { Users } from './collections/Users'
import { editor } from './fields/editor'
import { SiteSettings } from './globals/SiteSettings'
import { assertProductionEnv } from './lib/env'
import { runRetention } from './lib/retention'
import { siteUrl } from './lib/site'
import { syncEpisodesFromYouTube } from './lib/syncEpisodes'
import { migrations } from './migrations'
import { ptAO } from './i18n/ptAO'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = siteUrl()
const useS3 = Boolean(process.env.S3_BUCKET)

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET não está definido. Veja .env.example.')
}

// Em produção, recusa arrancar com segredos fracos, endereço de teste ou anti-spam desligado.
assertProductionEnv()

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    theme: 'dark', // o painel usa as mesmas cores escuras do site
    // Todas as datas do painel (listagens, campos): "20 de setembro de 2026, 10:00" (sem ordinal nem AM/PM).
    dateFormat: "d 'de' MMMM 'de' yyyy, HH:mm",
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' | Angola Digital Admin', icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }] },
    components: {
      graphics: { Logo: '@/components/admin/AdminLogo', Icon: '@/components/admin/AdminIcon' },
      beforeDashboard: ['@/components/admin/Welcome'],
    },
  },
  i18n: { supportedLanguages: { pt }, fallbackLanguage: 'pt', translations: { pt: ptAO } },
  collections: [
    Posts,
    Categories,
    Episodes,
    Events,
    Media,
    TeamMembers,
    Partners,
    TopicSuggestions,
    GuestApplications,
    Users,
  ],
  globals: [SiteSettings],
  editor,
  secret: process.env.PAYLOAD_SECRET,
  // Só o nosso domínio pode fazer pedidos autenticados à API (protecção CSRF/CORS).
  cors: [serverURL],
  csrf: [serverURL],
  upload: { limits: { fileSize: 10 * 1024 * 1024 } }, // 10 MB por ficheiro
  graphQL: { disable: true }, // não usamos GraphQL -> menos superfície de ataque
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Em produção o esquema muda só através de migrações versionadas (src/migrations).
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  email: nodemailerAdapter({
    defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'nao-responder@angoladigital.local',
    defaultFromName: process.env.EMAIL_FROM_NAME || 'Angola Digital',
    skipVerify: process.env.NODE_ENV !== 'production',
    transportOptions: {
      host: process.env.SMTP_HOST || 'localhost',
      port: Number(process.env.SMTP_PORT || 1025),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    },
  }),
  jobs: {
    tasks: [
      {
        // A cada hora: importa vídeos novos do canal do YouTube como episódios em rascunho.
        slug: 'syncYouTube',
        retries: 2,
        schedule: [{ cron: '0 5 * * * *', queue: 'hourly' }],
        handler: async ({ req }) => {
          if (!process.env.YOUTUBE_CHANNEL_ID) return { output: { skipped: true } }
          const output = await syncEpisodesFromYouTube(req.payload)
          return { output }
        },
      },
      {
        // Todos os dias: avisa a equipa e apaga dados antigos, se a limpeza estiver ligada nas Definições do site.
        slug: 'dataRetention',
        retries: 1,
        schedule: [{ cron: '0 30 6 * * *', queue: 'hourly' }],
        handler: async ({ req }) => ({ output: { ...(await runRetention(req.payload)) } }),
      },
    ],
    // Corre a fila a cada 5 min (adequado a servidor dedicado; não usar em serverless).
    autoRun: [{ cron: '0 */5 * * * *', queue: 'hourly' }],
    shouldAutoRun: () => !process.env.NEXT_BUILD,
  },
  sharp,
  plugins: [
    s3Storage({
      enabled: useS3,
      collections: {
        media: process.env.S3_PUBLIC_URL
          ? {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) =>
                [process.env.S3_PUBLIC_URL, prefix, filename].filter(Boolean).join('/'),
            }
          : true,
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT || undefined,
        region: process.env.S3_REGION || 'auto',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
        forcePathStyle: true,
      },
    }),
  ],
})
