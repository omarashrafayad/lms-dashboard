"use client"

import * as React from "react"
import Image from "next/image"
import { Newspaper } from "lucide-react"
import { resolveNewsImageUrl } from "../api/newsApi"
import { cn } from "@/lib/utils"

interface NewsCoverImageProps {
  newsId: string
  imageUrl?: string | null
  alt: string
  className?: string
  iconClassName?: string
}

export function NewsCoverImage({
  newsId,
  imageUrl,
  alt,
  className,
  iconClassName = "size-5",
}: NewsCoverImageProps) {
  const src = React.useMemo(
    () => resolveNewsImageUrl(newsId, imageUrl),
    [newsId, imageUrl]
  )
  const [failed, setFailed] = React.useState(false)

  React.useEffect(() => {
    setFailed(false)
  }, [src])

  if (failed) {
    return (
      <div
        className={cn(
          "bg-[#243B53]/10 text-[#243B53] flex items-center justify-center",
          className
        )}
      >
        <Newspaper className={iconClassName} />
      </div>
    )
  }

  return (
    <div className={cn("relative overflow-hidden bg-[#243B53]/5", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 600px"
        onError={() => setFailed(true)}
        className="object-cover"
      />
    </div>
  )
}
