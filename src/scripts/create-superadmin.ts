/**
 * Cria a conta RAIZ (super administrador), ou promove uma conta existente a super administrador.
 * É a única forma de criar a primeira conta: o registo pelo painel está fechado.
 *
 *   docker compose exec app pnpm create-superadmin
 *
 * Pergunta o email e a palavra-passe (esta não aparece no ecrã). Em automação, use as variáveis
 * SUPERADMIN_EMAIL, SUPERADMIN_NAME e SUPERADMIN_PASSWORD. Se o email já existir, só promove
 * (não altera a palavra-passe).
 */
import { createInterface } from 'node:readline'
import type { Writable } from 'node:stream'

import { getPayload } from 'payload'

import config from '../payload.config'

const MIN_PASSWORD = 12

function ask(question: string, hidden = false): Promise<string> {
  let muted = false
  const output = {
    write: (chunk: string) => {
      if (!muted) process.stdout.write(chunk)
      return true
    },
  } as unknown as Writable
  const rl = createInterface({ input: process.stdin, output, terminal: true })
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      resolve(answer.trim())
    })
    muted = hidden
  })
}

const email = (process.env.SUPERADMIN_EMAIL || (await ask('Email do super administrador: '))).toLowerCase()
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Email inválido.')
  process.exit(1)
}

const payload = await getPayload({ config })
const context = { bootstrap: true, disableRevalidate: true }

const existing = await payload.find({
  collection: 'users',
  where: { email: { equals: email } },
  limit: 1,
  depth: 0,
  overrideAccess: true,
})
const user = existing.docs[0]

if (user) {
  if (user.roles?.includes('superadmin')) {
    payload.logger.info(`${email} já é super administrador.`)
  } else {
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { roles: ['superadmin'] },
      overrideAccess: true,
      context,
    })
    payload.logger.info(`${email} promovido a super administrador (a palavra-passe não foi alterada).`)
  }
} else {
  const name = process.env.SUPERADMIN_NAME || (await ask('Nome: ')) || 'Super administrador'
  const password = process.env.SUPERADMIN_PASSWORD || (await ask(`Palavra-passe (mín. ${MIN_PASSWORD} caracteres): `, true))
  if (password.length < MIN_PASSWORD) {
    console.error(`A palavra-passe tem de ter pelo menos ${MIN_PASSWORD} caracteres.`)
    process.exit(1)
  }
  await payload.create({
    collection: 'users',
    data: { name, email, password, roles: ['superadmin'] },
    overrideAccess: true,
    context,
  })
  payload.logger.info(`Super administrador criado: ${email}`)
}
process.exit(0)
