import {
  handleReadComments,
  handleWriteComment,
} from '@/lib/server/comment-handlers'

export async function GET(request, { params }) {
  return handleReadComments(await params)
}

export async function PUT(request, { params }) {
  return handleWriteComment(request, await params, 'PUT')
}

export async function DELETE(request, { params }) {
  return handleWriteComment(request, await params, 'DELETE')
}
