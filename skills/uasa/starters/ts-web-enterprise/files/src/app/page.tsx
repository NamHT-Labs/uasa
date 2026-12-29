import { TaskBoard } from '@/features/tasks/index.ts';

export default function HomePage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Tasks</h1>
      <TaskBoard />
    </>
  );
}
