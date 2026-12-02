import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Line, Ticket, TicketStatus } from '../contract.ts'
import { allergyLabel, COLUMNS, dishName, inColumn, lineWarning } from './kitchen.ts'

function line(contains: string[], traces: string[]): Line {
  return { id: 1, dish: 'Fondant', quantity: 1, note: null, contains, traces }
}

test('lineWarning: nothing for a safe dish', () => {
  assert.equal(lineWarning(line([], [])), null)
})

test('lineWarning: an allergen in the dish is severe, traces alone are not', () => {
  assert.deepEqual(lineWarning(line(['arachide'], [])), { text: 'Contient : arachide', severe: true })
  assert.deepEqual(lineWarning(line([], ['arachide'])), { text: 'Traces : arachide', severe: false })
  assert.deepEqual(lineWarning(line(['lait', 'œuf'], ['arachide'])), {
    text: 'Contient : lait, œuf · Traces : arachide',
    severe: true,
  })
})

test('absent allergy fields mean nothing to show', () => {
  assert.equal(allergyLabel(undefined), null)
  assert.equal(lineWarning({ id: 1, dish: 'Fondant', quantity: 1, note: null }), null)
})

// L'identifiant d'un ticket n'est pas son numéro d'envoi.
function ticket(number: number, status: TicketStatus): Ticket {
  return { id: number + 100, number, table: 1, status, lines: [] }
}

test('allergyLabel: nothing without allergy, singular for one, list for several', () => {
  assert.equal(allergyLabel([]), null)
  assert.equal(allergyLabel(['arachide']), 'Allergie : arachide')
  assert.equal(allergyLabel(['arachide', 'lait']), 'Allergies : arachide, lait')
})

test('three columns, in the order of the work', () => {
  assert.deepEqual(
    COLUMNS.map((column) => [column.status, column.title]),
    [['todo', 'À faire'], ['in-progress', 'En cours'], ['ready', 'Prêt']],
  )
})

test('three columns, each with its action', () => {
  assert.deepEqual(COLUMNS.map((column) => column.action), ['Passer en cours', 'Marquer prêt', 'Marquer servi'])
})

test('inColumn keeps the tickets of one status, in the order received', () => {
  const tickets = [ticket(1, 'ready'), ticket(2, 'todo'), ticket(3, 'in-progress'), ticket(4, 'todo')]
  assert.deepEqual(inColumn(tickets, 'todo').map((t) => t.number), [2, 4])
  assert.deepEqual(inColumn(tickets, 'in-progress').map((t) => t.number), [3])
  assert.deepEqual(inColumn(tickets, 'ready').map((t) => t.number), [1])
  assert.deepEqual(inColumn([], 'todo'), [])
})

test('dishName drops the nickname of the menu', () => {
  assert.equal(dishName('Blanquette de veau « legacy »'), 'Blanquette de veau')
  assert.equal(dishName("Soupe à l'oignon « retour d'expérience »"), "Soupe à l'oignon")
  assert.equal(dishName('Poisson du jour « sous réserve de livraison »'), 'Poisson du jour')
})

test('dishName leaves a plain name alone, and never returns nothing', () => {
  assert.equal(dishName('Crème brûlée'), 'Crème brûlée')
  assert.equal(dishName('« Mystère »'), '« Mystère »')
})
