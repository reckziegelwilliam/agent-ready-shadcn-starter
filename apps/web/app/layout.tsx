import { Geist, Geist_Mono } from "next/font/google"

import "@workspace/ui/globals.css"
import { AppProviders } from "@/components/app-providers"
import { NavWrapper } from "@/components/nav-wrapper"
import { cn } from "@workspace/ui/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <AppProviders>
          <NavWrapper />
          {children}
        </AppProviders>
      </body>
    </html>
  )
}
