import { handleCreateTaskComment } from '@/lib/server/project-action-handlers'
import { handleReadComments } from '@/lib/server/comment-handlers'

export async function GET(request, { params }) {
  return handleReadComments(await params)
}

export async function POST(request, { params }) {
  return handleCreateTaskComment(request, await params)
}
