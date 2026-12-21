'use server'

import { headers } from 'next/headers'

import { clientIpFrom } from '../clientIp'
import { escapeHtml } from '../escapeHtml'
import {
  echoValues,
  flattenErrors,
  type FormState,
  guestApplicationSchema,
  topicSuggestionSchema,
} from '../formSchemas'
import { getPayloadClient } from '../payload'
import { rateLimit } from '../rateLimit'
import { siteUrl } from '../site'
import { verifyTurnstile } from '../turnstile'

const HOUR = 60 * 60 * 1000
// Tentativas (incluindo erros de preenchimento) e envios gravados têm limites separados,
// para não bloquear quem se engana mas travar quem tenta inundar a base de dados.
const ATTEMPTS = { limit: 20, windowMs: HOUR }
const SAVES = { limit: 5, windowMs: HOUR }
// Teto global por formulário, independente do IP: se alguém conseguir falsificar o IP, não consegue
// inundar a base de dados nem a caixa de email da equipa.
const GLOBAL_SAVES = { limit: 100, windowMs: HOUR }

async function clientIp(): Promise<string> {
  const h = await headers()
  return clientIpFrom((name) => h.get(name))
}

/** Verificações baratas primeiro (honeypot + limite de tentativas). Devolve erro ou null. */
async function preflight(formData: FormData, formKey: string): Promise<{ error: FormState | null; ip: string }> {
  const ip = await clientIp()

  // Honeypot: campo invisível que humanos não preenchem. Fingimos sucesso para não dar pistas ao bot.
  if (String(formData.get('contact_hp') ?? '').length > 0) {
    return { error: { status: 'success', message: 'Obrigado pela mensagem.' }, ip }
  }

  const rl = rateLimit(`attempt:${formKey}:${ip}`, ATTEMPTS.limit, ATTEMPTS.windowMs)
  if (!rl.ok) return { error: tooMany(rl.retryAfterMs), ip }
  return { error: null, ip }
}

/**
 * Turnstile só depois da validação: o token é de uso único, por isso não o gastamos
 * em envios que vão falhar por um campo mal preenchido.
 */
async function humanCheck(formData: FormData, ip: string): Promise<FormState | null> {
  const human = await verifyTurnstile(formData.get('cf-turnstile-response') as string | null, ip)
  return human
    ? null
    : { status: 'error', message: 'Não conseguimos confirmar que é humano. Aguarde a verificação e tente de novo.' }
}

function tooMany(retryAfterMs: number): FormState {
  return {
    status: 'error',
    message: `Já recebemos vários envios seus. Tente novamente dentro de ${Math.ceil(retryAfterMs / 60000)} min.`,
  }
}

function busy(): FormState {
  return { status: 'error', message: 'Estamos a receber muitos envios neste momento. Tente novamente daqui a pouco.' }
}

async function notifyTeam(subject: string, rows: [string, unknown][]) {
  const to = (process.env.NOTIFY_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (!to.length) return
  const payload = await getPayloadClient()
  const html = `<h2>${escapeHtml(subject)}</h2><table cellpadding="6">${rows
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => `<tr><th align="left" valign="top">${escapeHtml(k)}</th><td>${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table><p><a href="${escapeHtml(siteUrl())}/admin">Abrir o painel</a></p>`
  try {
    await payload.sendEmail({ to, subject: `[Angola Digital] ${subject}`, html })
  } catch (err) {
    payload.logger.error({ err }, 'Falha ao enviar notificação de formulário')
  }
}

async function confirmToSender(email: string | undefined, name: string | undefined, what: string) {
  if (!email) return
  const payload = await getPayloadClient()
  try {
    await payload.sendEmail({
      to: email,
      subject: 'Recebemos a sua mensagem | Angola Digital',
      html: `<p>Olá${name ? ` ${escapeHtml(name)}` : ''},</p><p>Obrigado pela sua ${escapeHtml(what)}. Já chegou à equipa e vamos ler com atenção. Se avançarmos, entramos em contacto consigo.</p><p>Um abraço,<br>Equipa Angola Digital</p>`,
    })
  } catch (err) {
    payload.logger.error({ err }, 'Falha ao enviar confirmação ao remetente')
  }
}

export async function submitTopicSuggestion(_prev: FormState, formData: FormData): Promise<FormState> {
  const { error, ip } = await preflight(formData, 'topic')
  if (error) return { ...error, values: echoValues(formData) }

  const parsed = topicSuggestionSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Verifique os campos assinalados.',
      fieldErrors: flattenErrors(parsed.error),
      values: echoValues(formData),
    }
  }
  const { consent: _c, ...data } = parsed.data
  const notHuman = await humanCheck(formData, ip)
  if (notHuman) return { ...notHuman, values: echoValues(formData) }
  const saves = rateLimit(`save:topic:${ip}`, SAVES.limit, SAVES.windowMs)
  if (!saves.ok) return { ...tooMany(saves.retryAfterMs), values: echoValues(formData) }
  if (!rateLimit('save:topic:all', GLOBAL_SAVES.limit, GLOBAL_SAVES.windowMs).ok) return { ...busy(), values: echoValues(formData) }

  const payload = await getPayloadClient()
  try {
    await payload.create({
      collection: 'topic-suggestions',
      data: { ...data, status: 'new', consentAt: new Date().toISOString() },
      overrideAccess: true, // criação pública controlada apenas por esta action
    })
  } catch (err) {
    payload.logger.error({ err }, 'Erro ao gravar sugestão de tema')
    return { status: 'error', message: 'Ocorreu um erro. Tente novamente mais tarde.', values: echoValues(formData) }
  }

  await Promise.all([
    notifyTeam('Nova sugestão de tema', [
      ['Tema', data.topic],
      ['Descrição', data.description],
      ['Convidado sugerido', data.suggestedGuest],
      ['Nome', data.name],
      ['Email', data.email],
    ]),
    confirmToSender(data.email, data.name, 'sugestão de tema'),
  ])

  return { status: 'success', message: 'Obrigado. A sua sugestão já chegou à equipa.' }
}

export async function submitGuestApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  const { error, ip } = await preflight(formData, 'guest')
  if (error) return { ...error, values: echoValues(formData) }

  const raw = Object.fromEntries(formData)
  const links = formData
    .getAll('links')
    .map((v) => String(v).trim())
    .filter(Boolean)
  const parsed = guestApplicationSchema.safeParse({ ...raw, links })
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Verifique os campos assinalados.',
      fieldErrors: flattenErrors(parsed.error),
      values: echoValues(formData),
    }
  }
  const { consent: _c, links: parsedLinks, ...data } = parsed.data
  const notHuman = await humanCheck(formData, ip)
  if (notHuman) return { ...notHuman, values: echoValues(formData) }
  const saves = rateLimit(`save:guest:${ip}`, SAVES.limit, SAVES.windowMs)
  if (!saves.ok) return { ...tooMany(saves.retryAfterMs), values: echoValues(formData) }
  if (!rateLimit('save:guest:all', GLOBAL_SAVES.limit, GLOBAL_SAVES.windowMs).ok) return { ...busy(), values: echoValues(formData) }

  const payload = await getPayloadClient()
  try {
    await payload.create({
      collection: 'guest-applications',
      data: {
        ...data,
        expertiseArea: data.expertiseArea as never,
        links: parsedLinks.map((url) => ({ url })),
        status: 'new',
        consentAt: new Date().toISOString(),
      },
      overrideAccess: true,
    })
  } catch (err) {
    payload.logger.error({ err }, 'Erro ao gravar candidatura')
    return { status: 'error', message: 'Ocorreu um erro. Tente novamente mais tarde.', values: echoValues(formData) }
  }

  await Promise.all([
    notifyTeam('Nova candidatura de convidado', [
      ['Nome', data.fullName],
      ['Email', data.email],
      ['Telefone', data.phone],
      ['Cargo', data.jobTitle],
      ['Organização', data.organization],
      ['Área', data.expertiseArea === 'other' ? data.expertiseOther : data.expertiseArea],
      ['Tema', data.proposedTopic],
      ['Proposta', data.pitch],
      ['Links', parsedLinks.join('\n')],
    ]),
    confirmToSender(data.email, data.fullName, 'candidatura'),
  ])

  return { status: 'success', message: 'Candidatura recebida. Vamos ler com calma e damos notícias em breve.' }
}
