'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import BrandLogo from '@/components/BrandLogo'
import Footer from '@/components/Footer'
import { useToast } from '@/components/ToastProvider'

export default function NotFoundPage() {
  const { notify, dismiss } = useToast()
  useEffect(() => {
    const id = notify({
      type: 'error',
      message: 'La page demandée est introuvable.',
    })
    return () => dismiss(id)
  }, [notify, dismiss])
  return (
    <div className='flex min-h-dvh min-w-0 flex-col bg-background font-inter'>
      <header className='border-b border-ui-border bg-white'>
        <div className='mx-auto w-full max-w-7xl px-4 py-6 sm:px-6'>
          <Link
            href='/'
            aria-label='Abricot — Accueil'
            className='inline-flex min-h-11 max-w-full items-center rounded-sm'
          >
            <BrandLogo width={144} />
          </Link>
        </div>
      </header>
      <main
        id='main-content'
        tabIndex={-1}
        className='mx-auto flex w-full min-w-0 max-w-2xl flex-1 flex-col items-center justify-center px-6 py-16 text-center'
      >
        <div
          aria-hidden={true}
          className='mb-6 flex flex-wrap items-center justify-center gap-5'
        >
          <p className='font-sans text-[96px] leading-none font-bold text-brand sm:text-[128px]'>
            404
          </p>
          <Image
            src='/svg/abricot.svg'
            alt=''
            width={80}
            height={80}
            className='size-20 shrink-0'
          />
        </div>
        <h1 className='text-3xl leading-tight font-semibold text-foreground [overflow-wrap:anywhere]'>
          Page introuvable
        </h1>
        <p className='mt-4 max-w-md text-base leading-7 text-muted [overflow-wrap:anywhere]'>
          Cette page n’existe pas ou a été déplacée. Retrouvez votre espace
          depuis l’accueil.
        </p>
        <Link
          href='/'
          className='mt-8 inline-flex min-h-11 min-w-0 max-w-full items-center justify-center rounded-[10px] border border-transparent bg-foreground px-6 py-3 text-base leading-6 text-white hover:bg-surface-inverse focus:border-brand focus:bg-white focus:text-link [overflow-wrap:anywhere]'
        >
          Retour à l’accueil
        </Link>
      </main>
      <Footer />
    </div>
  )
}
