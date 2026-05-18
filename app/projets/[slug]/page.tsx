import { notFound } from 'next/navigation'
import { getProjectBySlug } from '@/lib/supabase/queries'
import ProjectDetailClient from './project-detail-client'

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)

  if (!project) notFound()

  return <ProjectDetailClient project={project} />
}
