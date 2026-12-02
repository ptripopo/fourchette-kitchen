import { useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { Ticket } from '../contract.ts'
import { LoadError } from '../components/LoadError.tsx'
import { TicketCard } from '../components/TicketCard.tsx'
import { call, sentence } from '../lib/api.ts'
import { COLUMNS, inColumn } from '../lib/kitchen.ts'
import { useData } from '../lib/useData.ts'
import { useLock } from '../lib/useLock.ts'

// L'écran reste affiché toute la durée du service : il va chercher seul les nouveaux envois de la salle.
const REFRESH_MS = 5000

export function Board() {
  const { data: tickets, error: loadError, reload } = useData<Ticket[]>('/api/kitchen/tickets', REFRESH_MS)
  const { guard } = useLock()
  const [advancing, setAdvancing] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  function advance(ticket: Ticket) {
    void guard(async () => {
      setAdvancing(ticket.id)
      try {
        await call<Ticket>('POST', `/api/kitchen/tickets/${ticket.id}/advance`)
        setError(null)
      } catch (e) {
        setError(sentence(e))
      } finally {
        setAdvancing(null)
      }
      // Même après un refus (un collègue a pu avancer le ticket), l'écran se remet d'aplomb.
      await reload()
    })
  }

  if (tickets === null) return loadError === null ? null : <LoadError message={loadError} onRetry={reload} />

  return (
    <div className="flex flex-col gap-4">
      {error !== null && (
        <Alert variant="destructive" className="flex items-center justify-between gap-4">
          <AlertTitle className="text-lg font-bold">{error}</AlertTitle>
          <AlertDescription>
            <Button variant="outline" size="sm" onClick={() => setError(null)}>
              Fermer
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {loadError !== null && (
        <Alert variant="destructive">
          <AlertTitle className="text-lg font-bold">{loadError}</AlertTitle>
          <AlertDescription>L'écran se remettra à jour dès que l'API répondra.</AlertDescription>
        </Alert>
      )}
      <div className="grid gap-5 md:grid-cols-3">
        {COLUMNS.map((column) => {
          const list = inColumn(tickets, column.status)
          return (
            <section
              key={column.status}
              aria-labelledby={`column-${column.status}`}
              className="border-board-line bg-board-panel flex flex-col gap-4 rounded-xl border p-4 md:min-h-[60vh]"
            >
              <h2
                id={`column-${column.status}`}
                className="font-hand border-board-line border-b-2 border-dashed pb-3 text-center text-2xl"
              >
                {column.title}
              </h2>
              {list.length === 0 ? (
                <p className="font-hand text-foreground/55 text-center text-lg">{column.empty}</p>
              ) : (
                list.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    action={column.action}
                    busy={advancing === ticket.id}
                    onAdvance={() => advance(ticket)}
                  />
                ))
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
