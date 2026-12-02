import type { Line, Ticket, TicketStatus } from '../contract.ts'

export type Column = {
  status: TicketStatus
  title: string
  empty: string
  // Libellé du bouton qui fait passer un ticket à l'étape suivante ; après « Prêt », le ticket servi quitte l'écran.
  action: string | null
}

export const COLUMNS: Column[] = [
  { status: 'todo', title: 'À faire', empty: 'Rien à préparer.', action: 'Passer en cours' },
  { status: 'in-progress', title: 'En cours', empty: 'Rien sur le feu.', action: 'Marquer prêt' },
  { status: 'ready', title: 'Prêt', empty: 'Rien en attente de service.', action: 'Marquer servi' },
]

export function inColumn(tickets: Ticket[], status: TicketStatus): Ticket[] {
  return tickets.filter((ticket) => ticket.status === status)
}

// Le contrat omet les champs d'allergie quand il n'y a rien à signaler : absent vaut vide.
export function allergyLabel(allergies: string[] = []): string | null {
  if (allergies.length === 0) return null
  return `${allergies.length === 1 ? 'Allergie' : 'Allergies'} : ${allergies.join(', ')}`
}

// severe : le plat contient une allergie déclarée ; sinon il peut seulement en contenir des traces.
export type Warning = { text: string; severe: boolean }

export function lineWarning(line: Line): Warning | null {
  const contains = line.contains ?? []
  const traces = line.traces ?? []
  const parts: string[] = []
  if (contains.length > 0) parts.push(`Contient : ${contains.join(', ')}`)
  if (traces.length > 0) parts.push(`Traces : ${traces.join(', ')}`)
  if (parts.length === 0) return null
  return { text: parts.join(' · '), severe: contains.length > 0 }
}

// La carte affiche un surnom entre guillemets (« Blanquette de veau « legacy » ») : la cuisine n'en veut que le plat.
export function dishName(dish: string): string {
  const name = dish.replace(/\s*«[^«»]*»\s*$/, '')
  return name === '' ? dish : name
}
