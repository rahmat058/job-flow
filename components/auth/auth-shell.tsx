import Image from 'next/image'
import { Logo } from '@/components/layout/logo'
import { unsplash } from '@/lib/media/unsplash'

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <main className="flex min-h-full flex-1 bg-background">
      <div className="relative hidden w-[42%] overflow-hidden lg:block">
        <Image
          src={unsplash.authSide}
          alt=""
          fill
          priority
          className="object-cover"
          sizes="42vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-primary-700/40 to-neutral-900/30" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-white">
          <p className="text-xsmall font-semibold tracking-widest text-primary-200 uppercase">
            JobFlow
          </p>
          <p className="mt-2 max-w-sm text-h2 font-semibold">
            Track every application with the same calm dashboard you just saw.
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="mb-6">
          <Logo />
        </div>
        <div className="w-full max-w-md rounded-md border border-neutral-200 bg-surface p-6 shadow-level-2 sm:p-8">
          <h1 className="text-h1 font-bold text-neutral-900">{title}</h1>
          <p className="mt-2 text-body-lg text-neutral-600">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  )
}
