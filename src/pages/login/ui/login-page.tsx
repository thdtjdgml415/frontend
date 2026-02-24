import { LoginButton } from '@/features/auth/login/ui/login-button';
import { endpoints } from '@/shared/api/endpoints';

export function LoginPage() {
  const loggedOut = new URLSearchParams(window.location.search).get('logged_out') === '1';

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl items-center px-4 py-10 sm:px-8">
      <section className="w-full rounded-2xl border border-border/70 bg-card/80 p-6 shadow-2xl backdrop-blur sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Steam Catalog</h1>
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground sm:text-base">
          로그인 후 메인 화면에서 게임 카탈로그를 카드 리스트로 확인하세요.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <LoginButton />
          <a
            className="inline-flex h-10 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition hover:bg-accent"
            href={endpoints.health}
            target="_blank"
            rel="noreferrer"
          >
            Health Check
          </a>
        </div>
        {loggedOut ? (
          <p className="mt-4 inline-flex rounded-md border border-border bg-accent px-3 py-1 text-xs text-muted-foreground">
            로그아웃되었습니다.
          </p>
        ) : null}
      </section>
    </main>
  );
}
