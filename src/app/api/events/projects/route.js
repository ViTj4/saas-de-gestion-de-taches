import { handleProjectEventStream } from '@/lib/server/project-event-stream'

export async function GET(request) {
  return handleProjectEventStream(request)
}
