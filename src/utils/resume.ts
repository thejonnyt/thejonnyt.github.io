import { glossary } from './glossary';
import type { Portfolio } from './portfolio';

const proficiency: Record<string, string> = {
  wizard: 'wizard',
  expert: 'expert',
  proficient: 'advanced',
  competent: 'intermediate',
  beginner: 'beginner'
};

function summarizeSkills({ skills }: Portfolio['skillsDatabase']) {
  const items = Object.entries(skills).sort(([a, first], [b, second]) =>
    (second.yearsOfExperience ?? 0) - (first.yearsOfExperience ?? 0) || a.localeCompare(b, 'en')
  );
  const groups: Record<string, string[]> = {};
  for (const [name, { level, yearsOfExperience }] of items) {
    const group = proficiency[level];
    if (!group) throw new Error(`Unknown skill level for ${name}: ${level}`);
    (groups[group] ??= []).push(yearsOfExperience == null ? name : `${name}(${yearsOfExperience})`);
  }
  return {
    schema: 'Skills grouped by proficiency. Entries use Skill(Years) and omit years when unknown.',
    order: Object.values(proficiency).filter(group => groups[group]),
    totalCount: items.length,
    ...groups
  };
}

// Build the detailed export once per language. PDF selections do not limit work history or skills.
export function serializeResume(source: Portfolio): string {
  const data = {
    profile: source.profile,
    experience: source.experience.map(({
      id, company, position, location, startDate, endDate, current, description, achievements, technologies
    }) => ({
      id, company, position, location, startDate, endDate, current, description, achievements, technologies
    })),
    education: source.education,
    projects: source.projects.map(({ featured, links, ...project }) => ({
      ...project,
      links: Object.fromEntries(Object.entries(links).map(([name, href]) =>
        [name, new URL(href!, source.profile.website).href]
      ))
    })),
    // Keep diagnostic terms and full citations on the publications page.
    papers: source.publications.map(({ year, citations }) => ({ year, citations: citations ?? null })),
    programs: source.programs.map(({ cvInclude, ...program }) => program),
    awards: source.awards.map(({ cvInclude, ...award }) => award),
    freelance: source.freelance,
    skills: summarizeSkills(source.skillsDatabase),
    meta: {
      version: '1.3',
      generatedAt: new Date().toISOString(),
      format: 'machine-readable-cv-json',
      language: source.language,
      description: 'Structured CV data optimized for automated processing tools'
    }
  };

  return JSON.stringify(data, (_, value) => typeof value === 'string'
    ? value.replace(/\{\{([a-z0-9-]+)\}\}/g, (_, id) => glossary.get(id)?.term ?? id)
    : value
  ).replaceAll('<', '\\u003c');
}

export const pdfPath = '/files/Johannes_Tauscher_CV.pdf';

export const cvLabels = {
  en: {
    download: 'Download CV',
    pdf: 'Download English CV (PDF)',
    pdfDetail: 'A two-page summary of my experience, education and technical skills.',
    copy: 'Copy CV',
    json: 'Copy detailed CV (JSON)',
    jsonDetail: 'Structured data for AI tools, including all roles, achievements and skills.',
    email: 'Send me an email',
    copied: 'CV copied to clipboard.',
    manual: 'Automatic copying is unavailable. Copy the selected CV text manually.',
    done: 'Close',
    close: 'Close notification'
  },
  de: {
    download: 'CV herunterladen',
    pdf: 'Englischen Lebenslauf herunterladen (PDF)',
    pdfDetail: 'Zwei Seiten zu meiner Berufserfahrung, Ausbildung und meinen technischen Kenntnissen.',
    copy: 'CV kopieren',
    json: 'Ausführlichen Lebenslauf kopieren (JSON)',
    jsonDetail: 'Strukturierte Daten für KI-Anwendungen mit allen Stationen, Erfolgen und Kenntnissen.',
    email: 'E-Mail schreiben',
    copied: 'Lebenslauf in die Zwischenablage kopiert.',
    manual: 'Automatisches Kopieren ist nicht verfügbar. Kopieren Sie den markierten Lebenslauf manuell.',
    done: 'Schließen',
    close: 'Benachrichtigung schließen'
  }
};
