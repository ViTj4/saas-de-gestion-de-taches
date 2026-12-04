'use client'

import Button from '@/components/Button'
import useDashboardQuery from '@/components/dashboard/use-dashboard-query'
import { fetchDashboardStats } from '@/lib/queries/dashboard'

export default function DashboardStats() {
  const query = useDashboardQuery('stats', fetchDashboardStats)
  const stats = query.data
  const cards = stats
    ? [
        {
          label: 'Tâches assignées',
          count: stats.tasks.total,
          detail: `${stats.tasks.byStatus.DONE} terminée(s)`,
        },
        {
          label: 'Priorité élevée ou urgente',
          count: stats.tasks.urgent,
          detail: 'Tous statuts confondus',
        },
        {
          label: 'Tâches en retard',
          count: stats.tasks.overdue,
          detail: 'Échéance dépassée, hors tâches terminées',
        },
        {
          label: 'Projets avec des tâches assignées',
          count: stats.projects.total,
          detail: 'Projets auxquels vos tâches sont rattachées',
        },
      ]
    : []
  return (
    <section
      aria-label='Statistiques personnelles'
      aria-busy={query.isPending}
      className='mt-8'
    >
      <p className='mb-3 text-sm text-muted'>
        Synthèse de toutes vos assignations, indépendante des filtres et du mois
        affiché.
      </p>
      {query.isPending && <p role='status'>Chargement des statistiques…</p>}
      {query.isError && (
        <div role='alert' className='mb-3 text-sm text-error'>
          <p>{query.error.message}</p>
          <Button variant='link' onClick={() => query.refetch()}>
            Réessayer les statistiques
          </Button>
        </div>
      )}
      {stats && (
        <dl className='grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {cards.map((card) => (
            <div
              key={card.label}
              className='min-w-0 rounded-xl border border-ui-border bg-white p-5'
            >
              <dt className='text-sm leading-6 [overflow-wrap:anywhere]'>
                {card.label}
              </dt>
              <dd className='mt-2 text-2xl font-medium'>{card.count}</dd>
              <dd className='mt-2 text-xs leading-5 text-muted'>
                {card.detail}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
