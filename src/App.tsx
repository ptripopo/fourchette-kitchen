import { Alert, AlertDescription } from '@/components/ui/alert'
import { Board } from './screens/Board.tsx'

export function App() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-4 p-6">
      <header className="border-mustard border-b-2 pb-2">
        <h1 className="font-hand text-3xl md:text-4xl">Fourchette & Cie — Cuisine</h1>
      </header>
      <Alert role="note">
        <AlertDescription>
          Données fictives de formation. Toute ressemblance avec un restaurant rentable serait fortuite.
        </AlertDescription>
      </Alert>
      <main className="flex-1">
        <Board />
      </main>
      <footer className="text-muted-foreground text-sm">
        Fourchette & Cie — Solutions de restauration à taille humaine
      </footer>
    </div>
  )
}
