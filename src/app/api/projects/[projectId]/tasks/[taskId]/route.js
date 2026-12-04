import {
  handleSaveTask,
  handleDeleteTask,
  handleUpdateTaskStatus,
} from '@/lib/server/project-action-handlers'

export async function PUT(request, { params }) {
  return handleSaveTask(request, await params)
}

export async function PATCH(request, { params }) {
  return handleUpdateTaskStatus(request, await params)
}

export async function DELETE(request, { params }) {
  return handleDeleteTask(request, await params)
}
