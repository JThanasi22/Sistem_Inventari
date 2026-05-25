export default function PlaceholderPage({ title, description }) {
  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="max-w-lg mx-auto text-center mt-20 animate-fade-in-up">
        <h2 className="font-headline-md text-headline-md text-on-surface mb-2">{title}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">{description}</p>
      </div>
    </main>
  )
}
