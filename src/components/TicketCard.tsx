import { ArrowRight, TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Line, Ticket } from '../contract.ts'
import { quantity } from '../lib/format.ts'
import { allergyLabel, dishName, lineWarning } from '../lib/kitchen.ts'

type Props = {
  ticket: Ticket
  // Libellé de l'étape suivante ; null quand le ticket est au bout du circuit.
  action: string | null
  busy: boolean
  onAdvance: () => void
}

function TicketLine({ line }: { line: Line }) {
  const warning = lineWarning(line)
  return (
    <li className={cn(warning?.severe === true && 'text-allergy')}>
      {quantity(line.quantity, dishName(line.dish))}
      {warning !== null && (
        <span
          className={cn(
            'flex items-center gap-1.5 pl-6 font-sans text-sm font-bold',
            warning.severe ? 'text-allergy' : 'text-caution',
          )}
        >
          <TriangleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {warning.text}
        </span>
      )}
      {line.note !== null && <span className="text-ticket-note block pl-6 text-base italic">↳ {line.note}</span>}
    </li>
  )
}

export function TicketCard({ ticket, action, busy, onAdvance }: Props) {
  const allergy = allergyLabel(ticket.allergies)
  return (
    <article
      aria-label={`Envoi n° ${ticket.number}, table ${ticket.table}`}
      className="ticket bg-ticket text-ticket-foreground font-hand flex flex-col gap-2 rounded-b-lg px-4 pt-5 pb-3 text-lg"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xl">n° {ticket.number}</span>
        <Badge
          variant="outline"
          className="border-ticket-foreground text-ticket-foreground font-hand h-7 border-[1.5px] px-3 text-base"
        >
          Table {ticket.table}
        </Badge>
      </div>
      {allergy !== null && (
        <p className="bg-allergy-surface text-allergy border-allergy flex items-center gap-2 rounded-md border px-2 py-1 font-sans text-sm font-bold uppercase">
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          {allergy}
        </p>
      )}
      <ul className="flex flex-col gap-0.5">
        {ticket.lines.map((line) => (
          <TicketLine key={line.id} line={line} />
        ))}
      </ul>
      {action !== null && (
        <Button
          className="bg-mustard text-mustard-foreground border-ticket-foreground hover:bg-mustard/85 h-10 w-14 self-end border-2"
          aria-label={`${action} : envoi n° ${ticket.number}`}
          title={action}
          disabled={busy}
          onClick={onAdvance}
        >
          <ArrowRight className="size-5" />
        </Button>
      )}
    </article>
  )
}
