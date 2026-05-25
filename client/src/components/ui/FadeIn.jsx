export default function FadeIn({ children, className = '', delay = 0 }) {
  const style = delay > 0 ? { animationDelay: `${delay}ms` } : undefined

  return (
    <div className={`animate-fade-in-up ${className}`.trim()} style={style}>
      {children}
    </div>
  )
}
