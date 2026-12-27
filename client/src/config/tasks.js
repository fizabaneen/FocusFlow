export function restoreTasks(current, previous, removedIds) {
  const currentById = new Map(current.map((task) => [task.id, task]));
  const previousIds = new Set(previous.map((task) => task.id));
  return [
    ...current.filter((task) => !previousIds.has(task.id)),
    ...previous.flatMap((task) => {
      const kept = currentById.get(task.id);
      if (kept) return [kept];
      return removedIds.has(task.id) ? [task] : [];
    }),
  ];
}
