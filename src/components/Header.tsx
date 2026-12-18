import Link from "next/link";
import { signOut } from "@/app/auth-actions";
import { getSession } from "@/lib/dal";
import { isDemoEmail } from "@/lib/demo";
import { NavLinks } from "@/components/NavLinks";
import { button, focusRing, mutedText } from "@/lib/ui";

// Three drops of paint: Macragge Blue, Mephiston Red and Retributor Armour
function LogoMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 30 14" className="logo-mark h-3.5 w-[30px] overflow-visible">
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
      {/* The logo in the middle, like the masthead of a hobby magazine: the
          app's sections on the left, the account on the right */}
      <header className="border-b border-line">
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8 lg:px-12">
          <div className="min-w-0">
            {session ?
              <nav aria-label="Main" className="-mx-2 hidden overflow-x-auto md:flex">
                <NavLinks />
              </nav>
            : <p className={`hidden text-sm md:block ${mutedText}`}>A painting coach for miniatures</p>}
          </div>

          <Link href="/" className={`logo flex items-center gap-2.5 rounded-sm ${focusRing}`}>
            <LogoMark />
            <span className="text-xl font-extrabold tracking-tight [font-stretch:115%] sm:text-2xl">Brushwise</span>
          </Link>

          <div className="flex items-center justify-end gap-2">
            {session ?
              <>
                <span className={`hidden text-sm lg:inline ${mutedText}`}>{session.user.name}</span>
                <form action={signOut}>
                  <button type="submit" className={button("quiet", "sm")}>
                    Sign out
                  </button>
                </form>
              </>
            : <nav aria-label="Account" className="flex items-center gap-2">
                <Link href="/sign-in" className={button("quiet", "sm")}>
                  Sign in
                </Link>
                <span className="hidden sm:block">
                  <Link href="/sign-up" className={button("primary", "sm")}>
                    Create account
                  </Link>
                </span>
              </nav>
            }
          </div>

          {/* On small screens the app's sections get their own row */}
          {session && (
            <nav aria-label="Sections" className="col-span-3 -mx-2 flex overflow-x-auto md:hidden">
              <NavLinks />
            </nav>
          )}
        </div>
      </header>
    </>
  );
}
