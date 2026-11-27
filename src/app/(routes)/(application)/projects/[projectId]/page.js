import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import ProjectDetails from '@/components/projects/ProjectDetails'
import { isValidId } from '@/lib/project-data'

export const metadata = {
  title: 'Tâches du projet',
  robots: { index: false, follow: false },
}

async function ProjectDetailsContent({ params }) {
  const { projectId } = await params
  if (!isValidId(projectId)) notFound()
  return <ProjectDetails key={projectId} projectId={projectId} />
}

function ProjectDetailsPlaceholder() {
  return (
    <main
      id='main-content'
      tabIndex={-1}
      aria-busy={true}
      className='mx-auto w-full max-w-7xl px-4 py-10 font-inter sm:px-6 sm:py-14'
    >
      <h1 className='mb-4 text-2xl leading-8 font-medium'>
        Chargement du projet…
      </h1>
      <p role='status'>Chargement des tâches et des contributeurs…</p>
    </main>
  )
}

export default function ProjectDetailsPage({ params }) {
  return (
    <Suspense fallback={<ProjectDetailsPlaceholder />}>
      <ProjectDetailsContent params={params} />
    </Suspense>
  )
}
