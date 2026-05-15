import { redirect } from "next/navigation";
import { cookies } from "next/headers";

async function login(formData: FormData) {
  "use server";
  const password = formData.get("password") as string;
  const validPassword = process.env.BASIC_AUTH_PASSWORD;

  if (validPassword && password === validPassword) {
    const cookieStore = await cookies();
    cookieStore.set("ft_auth", validPassword, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    redirect("/");
  }

  redirect("/login?error=1");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const hasError = params.error === "1";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1e1e1e]">
      <div className="w-full max-w-sm px-6">
        <div className="text-center mb-8">
          <h1
            className="text-2xl text-white mb-1"
            style={{ fontFamily: "var(--font-fraunces)" }}
          >
            Finance Tracker
          </h1>
          <p className="text-sm text-[#5a5a5a]">Enter your password to continue</p>
        </div>

        <form action={login} className="space-y-3">
          <input
            type="password"
            name="password"
            placeholder="Password"
            autoFocus
            className="w-full bg-[#252525] border border-white/[0.07] rounded-xl px-4 py-3 text-[#e5e5e5] placeholder-[#5a5a5a] focus:outline-none focus:border-[#57D978]/50 text-sm"
          />
          {hasError && (
            <p className="text-xs text-red-400">Incorrect password.</p>
          )}
          <button
            type="submit"
            className="w-full bg-[#57D978] hover:bg-[#4bc96a] text-[#1e1e1e] font-semibold rounded-xl py-3 text-sm transition-colors"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
