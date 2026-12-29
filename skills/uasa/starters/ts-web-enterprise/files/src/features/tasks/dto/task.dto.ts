/** A task as the source of the data sends it, for example an API. */
export type TaskDto = Readonly<{ id: string; title: string; completed_at: string | null }>;
