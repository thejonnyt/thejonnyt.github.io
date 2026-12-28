import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function read(section, suffix) {
  const name = `../src/content/${section}/data${suffix}.json`;
  return JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
}

function unique(ids) {
  assert(ids.every(id => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)));
  assert.equal(new Set(ids).size, ids.length, 'Duplicate ID');
}

for (const section of ['experience', 'education', 'projects', 'publications', 'intro']) {
  const versions = ['', '.de'].map(suffix => {
    const data = read(section, suffix);
    if (section === 'intro') {
      for (const key of ['name', 'email', 'website', 'title', 'cvSummary', 'location']) assert(data[key]?.trim(), key);
      return [data.email, data.website, data.name];
    }
    unique(data.map(row => row.id));
    return data.map(row => {
      const field = { experience: 'company', education: 'degree', projects: 'name', publications: 'title' }[section];
      assert(row[field]?.trim(), row.id);
      if (section === 'experience') {
        unique(row.cvBulletIds);
        unique(row.cvDefaultBulletIds ?? []);
        for (const id of row.cvDefaultBulletIds ?? []) assert(row.cvBulletIds.includes(id), id);
        assert.equal(row.cvBulletIds.length, (row.achievementsShort ?? row.achievements).length, row.id);
        assert(row.position && Array.isArray(row.cvTechnologies), row.id);
      }
      return [row.id, row.startDate, row.endDate, row.cvBulletIds, row.cvDefaultBulletIds, row.cvInclude];
    });
  });
  assert.deepEqual(...versions, section + ' translation mismatch');
}
console.log('Shared CV content validated in both languages.');
