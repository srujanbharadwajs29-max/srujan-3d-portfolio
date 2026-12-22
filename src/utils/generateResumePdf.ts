import { jsPDF } from 'jspdf'
import { PROFILE, SKILL_CATEGORIES, VERIFIED_PROJECTS } from '../data/portfolioData'

/**
 * Generates and downloads a clean, professionally formatted PDF resume
 * strictly from verified profile, education, skills, and GitHub project data.
 */
export function downloadResumePdf() {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 44
  const contentWidth = pageWidth - margin * 2
  let y = 44

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 40) {
      doc.addPage()
      y = 44
    }
  }

  const drawSectionHeading = (title: string) => {
    ensureSpace(34)
    y += 10
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.setTextColor(14, 116, 144) // Deep cyan accent readable on white paper
    doc.text(title.toUpperCase(), margin, y)
    y += 5
    doc.setDrawColor(14, 116, 144)
    doc.setLineWidth(1)
    doc.line(margin, y, pageWidth - margin, y)
    y += 14
  }

  // Top Header Band
  doc.setFillColor(8, 15, 31)
  doc.rect(0, 0, pageWidth, 108, 'F')

  // Accent bar beneath header
  doc.setFillColor(0, 200, 230)
  doc.rect(0, 108, pageWidth * 0.65, 3, 'F')
  doc.setFillColor(147, 51, 234)
  doc.rect(pageWidth * 0.65, 108, pageWidth * 0.35, 3, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.setTextColor(255, 255, 255)
  doc.text(PROFILE.fullName.toUpperCase(), margin, 46)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(125, 235, 255)
  doc.text(
    'AI & Computer Science Engineering Student  |  B.E. CSE (Artificial Intelligence)',
    margin,
    66
  )

  doc.setFontSize(9)
  doc.setTextColor(203, 213, 225)
  doc.text(
    `${PROFILE.college}  •  ${PROFILE.academicStatus}`,
    margin,
    82
  )
  doc.textWithLink(PROFILE.githubUrl, margin, 97, { url: PROFILE.githubUrl })

  y = 132

  // 1. Career Introduction
  drawSectionHeading('Career Introduction')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(30, 41, 59)
  const introLines = doc.splitTextToSize(PROFILE.heroIntro, contentWidth)
  doc.text(introLines, margin, y)
  y += introLines.length * 13.5 + 4

  // 2. Education
  drawSectionHeading('Education')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10.5)
  doc.setTextColor(15, 23, 42)
  doc.text(PROFILE.college, margin, y)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(14, 116, 144)
  doc.text(PROFILE.academicStatus, pageWidth - margin, y, { align: 'right' })
  y += 14

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(51, 65, 85)
  doc.text(`${PROFILE.degree} — ${PROFILE.branch}`, margin, y)
  y += 16

  // 3. Technical Skills
  drawSectionHeading('Technical Skills')
  SKILL_CATEGORIES.forEach((cat) => {
    ensureSpace(20)
    const names = cat.skills.map((s) => s.name).join(', ')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.3)
    doc.setTextColor(15, 23, 42)
    const label = `${cat.label}: `
    doc.text(label, margin, y)
    const labelWidth = doc.getTextWidth(label)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(51, 65, 85)
    const wrapped = doc.splitTextToSize(names, contentWidth - labelWidth)
    doc.text(wrapped, margin + labelWidth, y)
    y += Math.max(1, wrapped.length) * 13.5 + 2
  })

  // 4. Selected Projects (verified featured + verified public repos with links)
  drawSectionHeading('Selected Projects')
  const selectedProjects = VERIFIED_PROJECTS

  selectedProjects.forEach((project) => {
    const descLines = doc.splitTextToSize(project.description, contentWidth - 10)
    const techLine = `Technologies: ${project.technologies.join(' • ')}`
    const techLines = doc.splitTextToSize(techLine, contentWidth - 10)
    const linkNeeded = project.liveDemoUrl || project.repoUrl ? 12 : 0
    ensureSpace(22 + descLines.length * 12 + techLines.length * 11 + linkNeeded)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.8)
    doc.setTextColor(15, 23, 42)
    doc.text(project.title, margin, y)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.2)
    doc.setTextColor(100, 116, 139)
    const badge = project.liveDemoUrl
      ? 'Live Demo & GitHub'
      : project.repoUrl
        ? 'GitHub Repository'
        : 'GitHub Profile README'
    doc.text(badge, pageWidth - margin, y, { align: 'right' })
    y += 12

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.8)
    doc.setTextColor(51, 65, 85)
    doc.text(descLines, margin + 6, y)
    y += descLines.length * 11.5

    doc.setFont('helvetica', 'italic')
    doc.setFontSize(8.2)
    doc.setTextColor(71, 85, 105)
    doc.text(techLines, margin + 6, y)
    y += techLines.length * 10.5

    const primaryUrl = project.liveDemoUrl || project.repoUrl
    if (primaryUrl) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(14, 116, 144)
      doc.textWithLink(primaryUrl, margin + 6, y, { url: primaryUrl })
      y += 11
    }

    y += 6
  })

  // 5. GitHub Profile
  drawSectionHeading('GitHub Profile')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(30, 41, 59)
  doc.text('Explore public repositories and project source code: ', margin, y)
  const prefixW = doc.getTextWidth('Explore public repositories and project source code: ')
  doc.setTextColor(14, 116, 144)
  doc.textWithLink(PROFILE.githubUrl, margin + prefixW, y, { url: PROFILE.githubUrl })

  doc.save('Srujan_Bharadwaj_S_Resume.pdf')
}
