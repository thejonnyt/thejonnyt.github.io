import type { Language } from './language';
import intro from '../content/intro/data.json';
import introDe from '../content/intro/data.de.json';
import education from '../content/education/data.json';
import educationDe from '../content/education/data.de.json';
import experience from '../content/experience/data.json';
import experienceDe from '../content/experience/data.de.json';
import projects from '../content/projects/data.json';
import projectsDe from '../content/projects/data.de.json';
import publications from '../content/publications/data.json';
import publicationsDe from '../content/publications/data.de.json';
import misc from '../content/misc/data.json';
import miscDe from '../content/misc/data.de.json';
import skillsDatabase from '../content/skillsDatabase.json';

const content = {
  en: { intro, education, experience, projects, publications, misc },
  de: {
    intro: introDe,
    education: educationDe,
    experience: experienceDe,
    projects: projectsDe,
    publications: publicationsDe,
    misc: miscDe
  }
};

// The portfolio and clipboard share localized data. Typst reads the English files directly.
export function getPortfolio(language: Language) {
  const data = content[language];
  return {
    profile: data.intro,
    experience: data.experience,
    education: data.education,
    skillsDatabase,
    projects: data.projects.filter(project => project.featured),
    publications: data.publications,
    programs: data.misc.programs,
    awards: data.misc.awards,
    freelance: data.misc['Freelance & Pro Bono'],
    language
  };
}

export type Portfolio = ReturnType<typeof getPortfolio>;

export const labels = {
  en: {
    title: 'Portfolio & Resume',
    locale: 'en-US',
    present: 'Present',
    introduction: 'Introduction',
    profilePhoto: (name: string) => `Open high-resolution profile photo of ${name}`,
    email: 'Send email',
    newTab: 'opens in new tab',
    profile: 'profile',
    projects: 'Selected projects',
    video: 'Project video',
    playVideo: (name: string) => `Play ${name} video`,
    podcast: 'Listen to thesis podcast',
    experience: 'Experience',
    moreYear: 'Show {count} more year of experience',
    moreYears: 'Show {count} more years of experience',
    lessExperience: 'Show less experience',
    moreExperience: 'Show more experience',
    publications: 'Publications',
    citations: 'citations',
    education: 'Education',
    skills: 'Skills',
    programsAndAwards: 'Programs & Awards',
    programs: 'Programs',
    awards: 'Awards',
    about: 'About',
    readMore: 'Read more',
    readLess: 'Read less',
    playSummary: 'Play audio summary',
    audioSummary: 'Audio Summary',
    summaryIntro: 'Listen to a summary of Johannes’ profile by Google’s NotebookLM.',
    contact: 'Get in Touch',
    contactIntro: 'Working on scientific software or industrial data? I’d love to hear what your team is trying to figure out.',
    linkedIn: 'View LinkedIn Profile',
    linkedInProfile: (name: string) => `View ${name}’s LinkedIn profile`
  },
  de: {
    title: 'Portfolio & Lebenslauf',
    locale: 'de-DE',
    present: 'Aktuell',
    introduction: 'Vorstellung',
    profilePhoto: (name: string) => `Hochauflösendes Profilfoto von ${name} öffnen`,
    email: 'E-Mail senden',
    newTab: 'öffnet in neuem Tab',
    profile: 'Profil',
    projects: 'Ausgewählte Projekte',
    video: 'Projektvideo',
    playVideo: (name: string) => `Video zu ${name} abspielen`,
    podcast: 'Höre den Thesis-Podcast',
    experience: 'Erfahrung',
    moreYear: '{count} weiteres Jahr Erfahrung anzeigen',
    moreYears: '{count} weitere Jahre Erfahrung anzeigen',
    lessExperience: 'Weniger Erfahrung anzeigen',
    moreExperience: 'Mehr Erfahrung anzeigen',
    publications: 'Publikationen',
    citations: 'Zitierungen',
    education: 'Ausbildung',
    skills: 'Fähigkeiten',
    programsAndAwards: 'Programme & Auszeichnungen',
    programs: 'Programme',
    awards: 'Auszeichnungen',
    about: 'Über mich',
    readMore: 'Mehr lesen',
    readLess: 'Weniger lesen',
    playSummary: 'Audio-Zusammenfassung abspielen',
    audioSummary: 'Audio-Zusammenfassung',
    summaryIntro: 'Hören Sie eine Zusammenfassung von Johannes’ Profil mit Googles NotebookLM.',
    contact: 'Kontakt',
    contactIntro: 'Sie entwickeln wissenschaftliche Software oder arbeiten mit Industriedaten? Ich würde gerne erfahren, welche Fragen Ihr Team gerade beschäftigen.',
    linkedIn: 'LinkedIn-Profil ansehen',
    linkedInProfile: (name: string) => `LinkedIn-Profil von ${name} ansehen`
  }
};
