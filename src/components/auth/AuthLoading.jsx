export default function AuthLoading() {
  return (
    <main
      id='main-content'
      tabIndex={-1}
      className='flex min-h-dvh items-center justify-center p-6 font-inter'
    >
      <p role='status' className='text-center text-base leading-6'>
        Chargement de votre espace…
      </p>
    </main>
  )
}
