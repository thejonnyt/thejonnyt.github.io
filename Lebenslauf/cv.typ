#import "template.typ": *

#show: cv-document

#cv-header(
  "Johannes Michael Tauscher",
  "Data Scientist & Software Engineer",
  summary: "I led the statistical analysis behind three peer-reviewed papers and wrote the Python backend for a sports technology startup. I want to develop scientific software that helps explain how physical systems behave.",
  email: "j-tauscher@hotmail.com",
  linkedin: link("https://linkedin.com/in/johannes-tauscher")[linkedin.com/in/johannes-tauscher],
  github: link("https://github.com/thejonnyt")[github.com/thejonnyt],
  website: link("https://thejonnyt.github.io")[thejonnyt.github.io]
)

#section("Professional Experience")

#entry(
  "Specialist Data & Innovation · Digital Strategy",
  "Leipziger Verkehrsbetriebe (LVB)",
  "Leipzig, Germany",
  format-date("2026-05", "", current: true),
  description: [I build applications and automate workflows for public transport teams.],
  achievements: (
    [Developing a Power Apps questionnaire and editor for a quality assurance team of around 30 people.],
    [Built a Power Automate workflow that finds new RSS articles and uses a Copilot Studio agent to summarize and rank them by relevance.],
  ),
  technologies: ("Microsoft Power Platform", "Power Apps", "Power Automate", "Copilot Studio", "Azure CLI", "SharePoint"),
)

#entry(
  "Co-Founder & Technical Lead",
  "Raumdeuter GbR",
  "Leipzig, Germany",
  format-date("2024-11", "2025-12", current: false),
  description: [Technical lead for a four-person team developing software for sports clubs.],
  achievements: (
    [Took the product from concept to a football club pilot in under 12 months on a €30,000 development budget.],
    [Wrote the Python backend for semantic search and topic clustering before I began using AI coding assistants.],
    [Migrated service interfaces from FastAPI to gRPC for code generation and configured networking for ten Docker containers in development.],
  ),
  technologies: ("Python", "FastAPI", "gRPC", "Qdrant", "Docker", "CI/CD", "MariaDB"),
)

#entry(
  "Mathematics Teacher (Substitute)",
  "Rahn Education (Private School)",
  "Leipzig, Germany",
  format-date("2022-11", "2023-06", current: false),
  description: [Taught mathematics to groups of four to eight pupils.],
  achievements: (
    [Started a pupil-led lecture series on artificial intelligence.],
  ),
)

#entry(
  "Student Research Assistant · Statistical Modelling",
  "Child and Adolescent Psychiatry, Philipps University Marburg",
  "Marburg, Germany",
  format-date("2019-05", "2021-01", current: false),
  description: [I was responsible for statistical analysis, implementation and model evaluation.],
  achievements: (
    [Selected and implemented random forests in R for five age groups with partially overlapping questionnaires.],
    [Advised researchers on potential bias in subgroup analyses. My work contributed to three peer-reviewed papers.],
  ),
  technologies: ("R", "Random Forests", "Decision Trees", "ggplot2"),
)

#entry(
  "Intern, Data Analyst",
  "Westphalia DataLab GmbH",
  "Münster, Germany",
  format-date("2019-08", "2019-10", current: false),
  description: [Developed research software for medical imaging.],
  achievements: (
    [Improved an R Shiny interface for tracking experiments across MongoDB and PostgreSQL.],
    [Analyzed 3D imaging + clinical datasets in Python/R to surface diagnostic insights.],
  ),
  technologies: ("Python", "R Shiny", "MongoDB", "PostgreSQL"),
)


#v(0.2em)
#align(center)[
  #text(size: 9pt, style: "italic", fill: gray-color)[For brevity, this CV is curated. A complete work history is available on my #link("https://thejonnyt.github.io")[webpage] or upon request.]
]
#section("Education", break-before: true)

#simple-entry(
  "M.Sc Data Science, Faculty of Mathematics and Computer Science",
  "Leipzig University",
  "Leipzig, Germany",
  format-date("2021-04", "2024-10"),
  highlights: (
    [Overall Score: 1.7, personal focus on advanced statistics, Machine Learning, data privacy, and LLM applications.],
    [Master's Thesis (1.1): Neural Machine Translation with Transformers - Leveraging the Pivot Technique for Low-Resource Language Pairs.],
  ),
)

#simple-entry(
  "B.Sc. Data Science, Faculty of Mathematics and Computer Science",
  "Philipps University Marburg",
  "Marburg, Germany",
  format-date("2017-10", "2021-03"),
  highlights: (
    [Bachelor's Thesis (1.7): Multidimensional Data Exploration and Visualization of Membrane Proteins Attributes.],
  ),
)

#simple-entry(
  "B.A. Marketing and Technical Business Administration",
  "HAW Hamburg",
  "Hamburg, Germany",
  format-date("2012-03", "2017-10"),
  highlights: (
    [Bachelor's Thesis (1.7): Use of Linear Discriminant Analysis as an alternative to tree analysis - methodological evaluation and exemplary implementation using a survey on the success of movies.],
  ),
)

#section("Research")
3 peer-reviewed papers on clinical classification and statistical evaluation. #link("https://thejonnyt.github.io/#publications")[Publication list and DOIs]
#section("Technical Skills")

#skills-section((
  ("Programming Languages", ("Python", "Bash", "R", "SQL",)),
  ("Analysis, ML & AI", ("NLP", "Statistics", "RAG", "PyTorch", "scikit-learn",)),
  ("Backend & DevOps", ("Docker", "gRPC", "PostgreSQL", "Qdrant", "CI/CD", "FastAPI",)),
  ("Tools & Systems", ("Linux", "git",)),
  ("Microsoft", ("Azure", "Power Platform", "Power Apps", "Power Automate flows", "Copilot Studio agents", "SharePoint",)),
))
