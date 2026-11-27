import { handleCreateTaskComment } from '@/lib/server/project-action-handlers'

export async function POST(request, { params }) {
  return handleCreateTaskComment(request, await params)
}
