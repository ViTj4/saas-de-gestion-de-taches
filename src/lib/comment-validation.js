export const MAX_COMMENT_LENGTH = 2000

export function validateCommentContent(content) {
  if (
    typeof content !== 'string' ||
    !content.trim() ||
    content.trim().length > MAX_COMMENT_LENGTH
  )
    return 'Le commentaire doit contenir entre 1 et 2 000 caractères.'
  return ''
}
