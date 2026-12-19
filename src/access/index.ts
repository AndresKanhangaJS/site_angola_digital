import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

/**
 * Perfis do painel:
 *  - superadmin -> conta raiz: tudo, e é o ÚNICO perfil que cria, altera perfis e elimina utilizadores
 *  - admin      -> tudo no conteúdo e nas submissões, mas não gere contas
 *  - editor     -> publica conteúdo e trata sugestões/candidaturas
 *  - author     -> escreve rascunhos de artigos; não publica
 *
 * O superadmin passa em todas as verificações de perfil (ver hasRole).
 */
export const ROLES = ['superadmin', 'admin', 'editor', 'author'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = PayloadRequest['user']

export const isSuperAdmin = (user: MaybeUser): boolean =>
  Boolean(user && 'roles' in user && user.roles?.includes('superadmin'))

/** O superadmin tem implicitamente todos os perfis. */
export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  isSuperAdmin(user) || Boolean(user && 'roles' in user && user.roles?.some((r) => roles.includes(r as Role)))

export const isAdmin = (user: MaybeUser) => hasRole(user, 'admin')
export const isEditorOrAdmin = (user: MaybeUser) => hasRole(user, 'admin', 'editor')
export const isStaff = (user: MaybeUser) => hasRole(user, 'admin', 'editor', 'author')

// ---- Access functions (colecções) ----

export const superAdmins: Access = ({ req: { user } }) => isSuperAdmin(user)
export const admins: Access = ({ req: { user } }) => isAdmin(user)
export const editors: Access = ({ req: { user } }) => isEditorOrAdmin(user)
export const staff: Access = ({ req: { user } }) => isStaff(user)
export const anyone: Access = () => true
export const nobody: Access = () => false

/** Público vê apenas documentos publicados; equipa vê tudo (incluindo rascunhos). */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (isStaff(user)) return true
  const where: Where = { _status: { equals: 'published' } }
  return where
}

/** Admin/editor podem tudo; autor só os seus próprios documentos. */
export const editorsOrOwnAuthor: Access = ({ req: { user } }) => {
  if (isEditorOrAdmin(user)) return true
  if (hasRole(user, 'author') && user) {
    const where: Where = { author: { equals: user.id } }
    return where
  }
  return false
}

/** Admin vê todos os utilizadores; os restantes só a si próprios. */
export const adminsOrSelf: Access = ({ req: { user } }) => {
  if (isAdmin(user)) return true
  if (user) {
    const where: Where = { id: { equals: user.id } }
    return where
  }
  return false
}

/** Só o superadmin mexe nas contas de outros; cada utilizador pode alterar a própria (nome, palavra-passe). */
export const superAdminsOrSelf: Access = ({ req: { user } }) => {
  if (isSuperAdmin(user)) return true
  if (user) {
    const where: Where = { id: { equals: user.id } }
    return where
  }
  return false
}

// ---- Field access ----

export const superAdminFieldOnly: FieldAccess = ({ req: { user } }) => isSuperAdmin(user)
export const adminFieldOnly: FieldAccess = ({ req: { user } }) => isAdmin(user)
export const editorFieldOnly: FieldAccess = ({ req: { user } }) => isEditorOrAdmin(user)
