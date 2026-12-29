import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold">This page does not exist</h1>
      <Link className="text-accent underline" href="/">
        Go to the start page
      </Link>
    </>
  );
}
