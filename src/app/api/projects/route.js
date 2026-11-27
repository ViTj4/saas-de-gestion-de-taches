import {
  handleCreateProject,
  handleGetProjects,
} from '@/lib/server/project-handlers'

export async function GET() {
  return handleGetProjects()
}
export async function POST(request) {
  return handleCreateProject(request)
}
