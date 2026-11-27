export function isValidId(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)
}
export function mapPerson(person) {
  if (!person || !isValidId(person.id) || typeof person.email !== 'string')
    throw new Error('Invalid project member.')
  return {
    id: person.id,
    name:
      typeof person.name === 'string' && person.name.trim()
        ? person.name.trim()
        : person.email,
  }
}

/** Map nested backend membership records to the existing card contract. */
export function mapProject(project) {
  if (
    !project ||
    !isValidId(project.id) ||
    typeof project.name !== 'string' ||
    !project.name.trim() ||
    !isValidId(project.ownerId) ||
    !Array.isArray(project.members) ||
    !Number.isInteger(project._count?.tasks) ||
    project._count.tasks < 0
  )
    throw new Error('Invalid project response.')
  const owner = mapPerson(project.owner)
  if (owner.id !== project.ownerId) throw new Error('Invalid project owner.')
  const members = new Map([[owner.id, owner]])
  for (const membership of project.members) {
    const member = mapPerson(membership.user)
    if (!members.has(member.id)) members.set(member.id, member)
  }
  return {
    id: project.id,
    title: project.name.trim(),
    description:
      typeof project.description === 'string' ? project.description : '',
    ownerId: owner.id,
    members: Array.from(members.values()),
    totalTaskCount: project._count.tasks,
    completedTaskCount: project._count.tasks === 0 ? 0 : null,
    isProgressAvailable: project._count.tasks === 0,
  }
}

export function withProjectProgress(project, tasks) {
  if (
    !Array.isArray(tasks) ||
    tasks.some(
      (task) =>
        !['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'].includes(task?.status),
    )
  )
    throw new Error('Invalid project task states.')
  return {
    ...project,
    totalTaskCount: tasks.length,
    completedTaskCount: tasks.filter((task) => task.status === 'DONE').length,
    isProgressAvailable: true,
  }
}

export function isProjectSummary(project) {
  return Boolean(
    project &&
    isValidId(project.id) &&
    typeof project.title === 'string' &&
    typeof project.description === 'string' &&
    isValidId(project.ownerId) &&
    Array.isArray(project.members) &&
    project.members.every(
      (member) =>
        member && isValidId(member.id) && typeof member.name === 'string',
    ) &&
    Number.isInteger(project.totalTaskCount) &&
    project.totalTaskCount >= 0 &&
    typeof project.isProgressAvailable === 'boolean' &&
    (project.isProgressAvailable
      ? Number.isInteger(project.completedTaskCount) &&
        project.completedTaskCount >= 0 &&
        project.completedTaskCount <= project.totalTaskCount
      : project.completedTaskCount === null),
  )
}

export function mapSearchUsers(users) {
  if (!Array.isArray(users)) throw new Error('Invalid user search response.')
  return users.map((user) => {
    if (!user || !isValidId(user.id) || typeof user.email !== 'string')
      throw new Error('Invalid search user.')
    return {
      id: user.id,
      name: typeof user.name === 'string' ? user.name : '',
      email: user.email,
    }
  })
}
