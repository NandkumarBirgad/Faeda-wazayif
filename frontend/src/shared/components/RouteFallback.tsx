interface RouteFallbackProps {
  fullScreen?: boolean
}

export function RouteFallback({ fullScreen = false }: RouteFallbackProps) {
  return (
    <div
      className={
        fullScreen
          ? "min-h-screen w-full bg-[#061329] flex items-center justify-center"
          : "min-h-[50vh] w-full flex items-center justify-center py-16"
      }
      role="status"
      aria-label="Loading"
    >
      <div className="h-9 w-9 rounded-full border-2 border-[#1E3B75] border-t-[#2F6BF0] animate-spin" />
    </div>
  )
}
