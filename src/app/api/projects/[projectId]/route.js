import {
  handleUpdateProject,
  handleDeleteProject,
} from '@/lib/server/project-action-handlers'
import { handleGetProject } from '@/lib/server/project-handlers'

export async function GET(request, { params }) {
  const { projectId } = await params
  return handleGetProject(projectId)
}

export async function PUT(request, { params }) {
  return handleUpdateProject(request, await params)
}

export async function DELETE(request, { params }) {
  return handleDeleteProject(request, await params)
}
