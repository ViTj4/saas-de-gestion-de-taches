import { handleSaveTask } from '@/lib/server/project-action-handlers'

export async function POST(request, { params }) {
  return handleSaveTask(request, await params)
}
