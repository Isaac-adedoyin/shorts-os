import { signInWithGoogle, signInWithPassword, signUpWithPassword } from "./actions";

export default async function SignInPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="shell">
      <div className="page-wrap flex min-h-screen items-center justify-center py-16">
        <div className="glass grid w-full max-w-5xl gap-8 rounded-[32px] p-6 md:grid-cols-[1.1fr,0.9fr] md:p-10">
          <section className="rounded-[24px] bg-gradient-to-br from-sky-300/15 via-white/5 to-emerald-300/10 p-8">
            <p className="text-sm uppercase tracking-[0.3em] text-sky-200/70">Shorts OS</p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight md:text-5xl">
              Build a persistent AI content engine, not a one-shot generator.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300">
              Sign in to create project workspaces, upload reusable media, generate hooks and scripts, and render short-form reels asynchronously.
            </p>
          </section>
          <section className="space-y-6 rounded-[24px] bg-black/10 p-6">
            {error ? <p className="rounded-xl border border-rose-300/20 bg-rose-300/10 p-3 text-sm text-rose-200">{error}</p> : null}
            <form action={signInWithPassword} className="space-y-3 rounded-2xl border border-white/10 p-5">
              <h2 className="text-lg font-semibold">Sign in</h2>
              <input name="email" type="email" required placeholder="you@example.com" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
              <input name="password" type="password" required placeholder="Password" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
              <button className="w-full rounded-xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-950">Continue</button>
            </form>
            <form action={signUpWithPassword} className="space-y-3 rounded-2xl border border-white/10 p-5">
              <h2 className="text-lg font-semibold">Create account</h2>
              <input name="email" type="email" required placeholder="you@example.com" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
              <input name="password" type="password" required placeholder="Password" className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white" />
              <button className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">Create account</button>
            </form>
            <form action={signInWithGoogle}>
              <button className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">Continue with Google</button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}

