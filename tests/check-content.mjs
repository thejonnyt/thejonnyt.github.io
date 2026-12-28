import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function read(section, suffix) {
  const name = `../src/content/${section}/data${suffix}.json`;
  return JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
}

function unique(ids) {
  assert(ids.every(id => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)));
  assert.equal(new Set(ids).size, ids.length, 'Duplicate ID');
}

const content = new URL('../src/content/', import.meta.url);
const { terms } = JSON.parse(readFileSync(new URL('glossary.json', content)));
const { skills, qualitativeSkills, categoryColors } = JSON.parse(readFileSync(new URL('skillsDatabase.json', content)));
const termIds = new Set(terms.map(term => term.id));
assert.equal(termIds.size, terms.length, 'Duplicate glossary ID');
const skillNames = new Set();
for (const [name, skill] of Object.entries({ ...skills, ...qualitativeSkills })) {
  assert(!skillNames.has(name.toLowerCase()), name);
  skillNames.add(name.toLowerCase());
  assert(categoryColors[skill.category], name + ' missing category color');
  assert(skill.description?.trim() && skill.usedIn?.length, name + ' missing context');
  if (name in skills) {
    assert(['beginner', 'competent', 'proficient', 'expert', 'wizard'].includes(skill.level), name);
    assert(Number.isFinite(skill.yearsOfExperience) && skill.yearsOfExperience >= 0, name);
  }
}

function checkReferences(data) {
  for (const [, id] of JSON.stringify(data).matchAll(/\{\{([^{}]+)\}\}/g)) {
    assert(termIds.has(id), 'Missing glossary term ' + id);
  }
}

for (const suffix of ['', '.de']) checkReferences(read('misc', suffix));

for (const section of ['experience', 'education', 'projects', 'publications', 'intro']) {
  const versions = ['', '.de'].map(suffix => {
    const data = read(section, suffix);
    checkReferences(data);
    if (section === 'intro') {
      for (const key of ['name', 'email', 'website', 'title', 'cvSummary', 'location']) assert(data[key]?.trim(), key);
      return [data.email, data.website, data.name];
    }
    unique(data.map(row => row.id));
    return data.map(row => {
      const field = { experience: 'company', education: 'degree', projects: 'name', publications: 'title' }[section];
      assert(row[field]?.trim(), row.id);
      if (section === 'experience' || (section === 'projects' && row.featured)) {
        for (const name of row.technologies) assert(skillNames.has(name.toLowerCase()), row.id + ' missing skill ' + name);
      }
      if (section === 'projects') {
        for (const href of Object.values(row.links ?? {})) {
          if (href.startsWith('/')) assert(existsSync(new URL('../public' + href, import.meta.url)), href);
        }
      }
      if (section === 'experience' || section === 'education') {
        const month = /^\d{4}-(0[1-9]|1[0-2])$/;
        assert(month.test(row.startDate), row.id);
        if (row.current) assert(!row.endDate || row.endDate === 'present', row.id);
        else assert(month.test(row.endDate) && row.endDate >= row.startDate, row.id);
      }
      if (section === 'experience') {
        unique(row.cvBulletIds);
        unique(row.cvDefaultBulletIds ?? []);
        for (const id of row.cvDefaultBulletIds ?? []) assert(row.cvBulletIds.includes(id), id);
        assert.equal(row.cvBulletIds.length, (row.achievementsShort ?? row.achievements).length, row.id);
        assert(row.position && Array.isArray(row.cvTechnologies), row.id);
      }
      return [row.id, row.startDate, row.endDate, row.cvBulletIds, row.cvDefaultBulletIds, row.cvInclude, row.current, row.featured];
    });
  });
  assert.deepEqual(...versions, section + ' translation mismatch');
}
console.log('Shared CV content validated in both languages.');
