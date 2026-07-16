'use client'

import React, { useState } from 'react'
import { useUser } from '@clerk/nextjs' 
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/db/supabase-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

const onboardingSchema = z.object({
  education_level: z.enum(['high_school', 'undergraduate', 'masters', 'phd', 'teacher', 'other']),
  preferred_language: z.string().min(2),
  subjects: z.string().min(1, "Please enter at least one subject"),
})

type OnboardingValues = z.infer<typeof onboardingSchema>

export default function OnboardingPage() {
  const { user } = useUser() 
  const supabase = createClient()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue, 
    formState: { errors },
  } = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      preferred_language: 'en',
    }
  })

  async function onSubmit(values: OnboardingValues) {
    if (!user) {
      toast.error("You must be logged in to complete onboarding")
      return
    }

    setIsLoading(true)
    try {
      const subjectsArray = values.subjects.split(',').map(s => s.trim()).filter(Boolean)

      
      
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id, 
          email: user.primaryEmailAddress?.emailAddress,
          education_level: values.education_level,
          preferred_language: values.preferred_language,
          subjects: subjectsArray,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })

      if (error) throw error

      toast.success('Welcome to AuraLearn!')
      window.location.href = '/dashboard'
    } catch (error: any) {
      console.error("Onboarding Error:", error)
      toast.error(error.message || 'An error occurred during onboarding')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 relative overflow-hidden p-4">
      {}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/10 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800"
      >
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Personalize Your Journey</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Help us calibrate your AI Tutor to your academic level.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label className="text-slate-700 dark:text-slate-300">Education Level</Label>
            <Select
              onValueChange={(value) => setValue('education_level', value as any)}
            >
              <SelectTrigger className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                <SelectValue placeholder="Select your level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high_school">High School</SelectItem>
                <SelectItem value="undergraduate">Undergraduate</SelectItem>
                <SelectItem value="masters">Master's</SelectItem>
                <SelectItem value="phd">PhD</SelectItem>
                <SelectItem value="teacher">Teacher</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.education_level && <p className="text-xs text-red-500">{errors.education_level.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="language" className="text-slate-700 dark:text-slate-300">Preferred Language</Label>
            <Input
              id="language"
              {...register('preferred_language')}
              className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              placeholder="en"
            />
            {errors.preferred_language && <p className="text-xs text-red-500">{errors.preferred_language.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subjects" className="text-slate-700 dark:text-slate-300">Subjects of Interest</Label>
            <Input
              id="subjects"
              {...register('subjects')}
              className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              placeholder="e.g. Math, Physics, History"
            />
            {errors.subjects && <p className="text-xs text-red-500">{errors.subjects.message}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Complete Onboarding'}
          </Button>
        </form>
      </motion.div>
    </div>
  )
}