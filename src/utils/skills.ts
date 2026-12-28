import database from '../content/skillsDatabase.json';

const skills = { ...database.skills, ...database.qualitativeSkills };
const byName = new Map(Object.entries(skills).map(([name, skill]) => [name.toLowerCase(), skill]));
const colors: Record<string, string> = database.categoryColors;
const ratings: Record<string, number> = { beginner: 1, competent: 2, proficient: 3, expert: 4, wizard: 4 };

export function skillDetails(name: string) {
  const skill = byName.get(name.toLowerCase());
  if (!skill) throw new Error(`Missing metadata for skill: ${name}`);
  const level = 'level' in skill ? skill.level : undefined;
  return {
    ...skill,
    level,
    years: 'yearsOfExperience' in skill ? skill.yearsOfExperience : undefined,
    stars: level ? ratings[level] : 0,
    color: colors[skill.category]
  };
}
