"use client";

import * as React from "react"
import { motion } from "motion/react"
import { ExternalLink, Play, Quote } from "lucide-react"
import { Card, CardContent } from "../ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Button } from "../ui/button"
import { Badge } from "../ui/badge"
import { Separator } from "../ui/separator"
import { cn } from "../../utils/cn"

export const EmpathyCard = ({ text }: { text: string }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mb-4"
    >
      <Card className="bg-secondary/40 border-none backdrop-blur-sm shadow-sm">
        <CardContent className="p-6">
          <p className="text-base md:text-lg leading-relaxed text-foreground/90 font-sans">
            {text}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export const BibleVerseCard = ({
  verse,
  reference,
}: {
  verse: string
  reference: string
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
      className="mb-4 relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent rounded-xl opacity-50 blur-xl transition-opacity duration-500 group-hover:opacity-100" />
      <Card className="relative overflow-hidden border-primary/20 bg-card/60 backdrop-blur-md shadow-[0_0_15px_-3px_rgba(212,175,55,0.1)] hover:shadow-[0_0_20px_-3px_rgba(212,175,55,0.15)] transition-all duration-300">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary/40 to-transparent" />
        <CardContent className="p-6 md:p-8 flex flex-col items-center text-center space-y-4">
          <Quote className="w-6 h-6 text-primary/40 mb-2 rotate-180" />
          <p className="font-serif text-xl md:text-2xl leading-relaxed text-foreground font-medium italic">
            "{verse}"
          </p>
          <div className="w-12 h-[1px] bg-primary/30 my-4" />
          <Badge variant="outline" className="text-primary border-primary/30 px-3 py-1 text-sm font-sans tracking-wide">
            {reference}
          </Badge>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export const SermonSourceCard = ({
  title,
  preacher,
  church,
  avatarUrl,
  link,
}: {
  title: string
  preacher: string
  church: string
  avatarUrl: string
  link: string
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
      className="mb-4"
    >
      <Card className="group overflow-hidden bg-card/40 border-border hover:border-primary/30 transition-all duration-300">
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center p-4 gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <Avatar className="h-12 w-12 border border-primary/20 relative z-10">
                <AvatarImage src={avatarUrl} alt={preacher} />
                <AvatarFallback>{preacher[0]}</AvatarFallback>
              </Avatar>
            </div>
            
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-primary/90 truncate">
                  {preacher}
                </span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground truncate">
                  {church}
                </span>
              </div>
              <h4 className="text-base font-semibold text-foreground leading-tight line-clamp-1 group-hover:text-primary transition-colors duration-300">
                {title}
              </h4>
            </div>

            <Button 
              variant="secondary" 
              size="sm" 
              className="w-full sm:w-auto ml-auto shrink-0 gap-2 bg-secondary/50 hover:bg-primary hover:text-primary-foreground transition-all duration-300 group-hover:shadow-lg group-hover:shadow-primary/20"
              onClick={() => window.open(link, '_blank')}
            >
              <Play className="w-3 h-3 fill-current" />
              Watch Sermon
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export const TypingIndicator = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex items-center gap-2 p-4 text-muted-foreground text-sm"
    >
      <div className="flex gap-1">
        {[0, 1, 2].map((dot) => (
          <motion.div
            key={dot}
            className="w-1.5 h-1.5 bg-primary/50 rounded-full"
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: dot * 0.2,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <span className="text-xs ml-2 opacity-70">Prayerfully preparing an answer...</span>
    </motion.div>
  )
}
