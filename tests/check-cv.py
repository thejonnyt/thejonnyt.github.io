"""Check the actual text and page breaks in both generated English CVs."""
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
content = root / 'src/content'
roles = json.loads((content / 'experience/data.json').read_text())
profile = json.loads((content / 'intro/data.json').read_text())
skills = json.loads((content / 'skillsDatabase.json').read_text())['skills']

for path in [root / 'public/files/Johannes_Tauscher_CV.pdf', root / 'Lebenslauf/output/cv_ats.pdf']:
    text = subprocess.check_output(['pdftotext', '-layout', path, '-'], text=True)
    pages = [' '.join(page.split()) for page in text.rstrip().split('\f')]
    assert len(pages) == 2, f'{path.name} has {len(pages)} pages'
    first, second = pages
    assert profile['email'] in first and profile['name'] in first, path
    for role in roles:
        if role['cvInclude']:
            assert role['company'] in first, f"{path.name} page 1 missing {role['company']}"
    assert 'EDUCATION' not in first and second.startswith('EDUCATION '), path
    assert 'TECHNICAL SKILLS' in second, path
    for name, skill in skills.items():
        if skill.get('featured') and not skill.get('excludeFromCv'):
            assert skill.get('cvLabel', name) in second, f'{path.name} missing {name}'
    assert '{{' not in text, path
    print(f'{path.name} passed layout and content checks.')
