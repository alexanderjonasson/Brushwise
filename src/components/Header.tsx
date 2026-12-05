import Link from "next/link";
import { signOut } from "@/app/auth-actions";
import { getSession } from "@/lib/dal";
import { isDemoEmail } from "@/lib/demo";
import { NavLinks } from "@/components/NavLinks";
import { button, focusRing, mutedText } from "@/lib/ui";

// Three drops of paint: Macragge Blue, Mephiston Red and Retributor Armour
function LogoMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 30 14" className="h-3.5 w-[30px]">
      <circle cx="7" cy="7" r="6" fill="#0d407f" />
      <circle cx="15" cy="7" r="6" fill="#9a1115" />
      <circle cx="23" cy="7" r="6" fill="#c39e5a" />
    </svg>
  );
}

export async function Header() {
  const session = await getSession();

  const isDemo = session ? isDemoEmail(session.user.email) : false;

  return (
    <>
      {isDemo && (
        <aside aria-label="Demo account" className="border-b border-line bg-accent-soft px-4 py-2 text-center text-sm">
          This is a demo account with example data, deleted after 24 hours.{" "}
          <Link href="/sign-up" className={`rounded-sm font-semibold text-accent-ink underline underline-offset-4 ${focusRing}`}>
            Create your own account
          </Link>{" "}
          to keep your work.
        </aside>
      )}
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl 2xl:max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
          <Link href="/" className={`flex items-center gap-2.5 rounded-sm ${focusRing}`}>
            <LogoMark />
            <span className="text-xl font-extrabold tracking-tight [font-stretch:115%]">Brushwise</span>
          </Link>

          {session ?
            <>
              {/* On small screens the app links wrap onto their own row */}
              <nav aria-label="Main" className="order-last -mx-2 flex w-full overflow-x-auto sm:order-none sm:w-auto">
                <NavLinks />
              </nav>
              <div className="flex items-center gap-2">
                <span className={`hidden text-sm md:inline ${mutedText}`}>{session.user.name}</span>
                <form action={signOut}>
                  <button type="submit" className={button("quiet", "sm")}>
                    Sign out
                  </button>
                </form>
              </div>
            </>
          : <nav aria-label="Main" className="flex items-center gap-2">
              <Link href="/sign-in" className={button("quiet", "sm")}>
                Sign in
              </Link>
              <Link href="/sign-up" className={button("primary", "sm")}>
                Create account
              </Link>
            </nav>
          }
        </div>
      </header>
    </>
  );
}
