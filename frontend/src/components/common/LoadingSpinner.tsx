export default function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-3' }
  return (
    <div className="flex items-center justify-center p-8">
      <div className={`${sizes[size]} rounded-full border-blue-200 border-t-blue-600 animate-spin`} />
    </div>
  )
}
