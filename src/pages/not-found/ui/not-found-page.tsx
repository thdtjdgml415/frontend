import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-app px-4 text-foreground">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-center">
        <h1 className="text-2xl font-bold">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">페이지를 찾을 수 없습니다.</p>
        <Link className="mt-4 inline-flex rounded-md border border-border px-4 py-2 text-sm hover:bg-accent" to="/">
          로그인으로 이동
        </Link>
      </section>
    </main>
  );
}
