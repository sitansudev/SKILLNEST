/* Seed: science branches, subjects, topics, categories and sample resources.
   Safe to re-run (uses upserts). The admin account is created only when
   SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are set in the environment. */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const TAXONOMY = {
  "Computer Science": {
    description: "Algorithms, systems and software.",
    subjects: { "Algorithms and Data Structures": ["Sorting", "Graphs"], "Databases": ["Relational model", "SQL basics"] },
  },
  Physics: {
    description: "From classical mechanics to modern physics.",
    subjects: { "Classical Mechanics": ["Newton's laws", "Energy and work"], Thermodynamics: ["Laws of thermodynamics"] },
  },
  Chemistry: {
    description: "Structure, reactions and the properties of matter.",
    subjects: { "Organic Chemistry": ["Functional groups"], "Physical Chemistry": ["Chemical kinetics"] },
  },
  Mathematics: {
    description: "Pure and applied mathematics.",
    subjects: { "Linear Algebra": ["Vector spaces", "Eigenvalues"], Calculus: ["Limits and continuity"] },
  },
  Biology: {
    description: "Life from molecules to ecosystems.",
    subjects: { "Cell Biology": ["Cell structure"], Genetics: ["Mendelian inheritance"] },
  },
  Engineering: {
    description: "Applied science across engineering disciplines.",
    subjects: { "Electrical Engineering": ["Circuit analysis"], "Mechanical Engineering": ["Statics"] },
  },
};

const CATEGORIES = ["Lecture notes", "Reference", "Exam preparation", "Practice problems"];

// topic key = "Subject > Topic". PDF/DOWNLOAD samples use placeholder URLs, so they are seeded as drafts.
const RESOURCES = [
  {
    title: "Insertion sort and merge sort compared", topic: "Algorithms and Data Structures > Sorting", type: "NOTE", difficulty: "BEGINNER", category: "Lecture notes", tags: ["sorting", "complexity"],
    description: "A short comparison of two classic sorting algorithms, with running-time analysis.",
    content: "Insertion sort builds a sorted prefix one element at a time. It runs in O(n^2) in the worst case but O(n) on nearly sorted input.\n\nMerge sort splits the array in half, sorts each half recursively and merges the results. It runs in O(n log n) in every case and needs O(n) extra space.\n\nChoose insertion sort for very small or nearly sorted inputs, and merge sort when you need predictable performance.",
  },
  {
    title: "Introduction to Algorithms (MIT OpenCourseWare)", topic: "Algorithms and Data Structures > Graphs", type: "LINK", difficulty: "INTERMEDIATE", category: "Reference", tags: ["algorithms", "course"],
    description: "Full lecture notes, problem sets and exams for MIT's undergraduate algorithms course.",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
  },
  {
    title: "Relational model and keys", topic: "Databases > Relational model", type: "NOTE", difficulty: "BEGINNER", category: "Lecture notes", tags: ["sql", "database design"],
    description: "Relations, tuples, primary keys and foreign keys explained with a small example.",
    content: "A relation is a set of tuples that share the same attributes. A primary key uniquely identifies each tuple. A foreign key is an attribute whose values must match a primary key in another relation, which is how the model expresses links between entities.\n\nExample: Student(id, name) and Enrolment(student_id, course_id). student_id in Enrolment is a foreign key referring to Student.id.",
  },
  {
    title: "Newton's laws of motion: worked summary", topic: "Classical Mechanics > Newton's laws", type: "NOTE", difficulty: "BEGINNER", category: "Exam preparation", tags: ["mechanics", "forces"],
    description: "The three laws with one worked problem each.",
    content: "First law: a body keeps its state of rest or uniform motion unless a net external force acts on it.\nSecond law: net force equals mass times acceleration, F = ma.\nThird law: when body A exerts a force on body B, B exerts an equal and opposite force on A.\n\nWorked problem: a 2 kg block is pushed with a net force of 6 N. Its acceleration is 6 / 2 = 3 m/s^2.",
  },
  {
    title: "Classical Mechanics course materials (MIT OpenCourseWare)", topic: "Classical Mechanics > Energy and work", type: "LINK", difficulty: "INTERMEDIATE", category: "Reference", tags: ["mechanics", "course"],
    description: "Lecture notes and problem sets covering work, energy and conservation laws.",
    url: "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/",
  },
  {
    title: "The laws of thermodynamics in one page", topic: "Thermodynamics > Laws of thermodynamics", type: "NOTE", difficulty: "BEGINNER", category: "Exam preparation", tags: ["thermodynamics", "entropy"],
    description: "Zeroth to third law, stated plainly with the intuition behind each.",
    content: "Zeroth law: if A and B are each in thermal equilibrium with C, they are in equilibrium with each other. This is what makes temperature well defined.\nFirst law: energy is conserved. The change in internal energy equals heat added minus work done by the system.\nSecond law: the entropy of an isolated system does not decrease.\nThird law: as temperature approaches absolute zero, the entropy of a perfect crystal approaches a constant minimum.",
  },
  {
    title: "Identifying common functional groups", topic: "Organic Chemistry > Functional groups", type: "NOTE", difficulty: "BEGINNER", category: "Lecture notes", tags: ["organic chemistry", "nomenclature"],
    description: "Alcohols, aldehydes, ketones, carboxylic acids, amines and esters at a glance.",
    content: "Alcohol: -OH on a saturated carbon.\nAldehyde: C=O at the end of a chain, with one hydrogen on the carbonyl carbon.\nKetone: C=O inside a chain, between two carbons.\nCarboxylic acid: -COOH.\nAmine: nitrogen bonded to carbon, as in R-NH2.\nEster: R-COO-R'.",
  },
  {
    title: "Rate laws and reaction order", topic: "Physical Chemistry > Chemical kinetics", type: "NOTE", difficulty: "INTERMEDIATE", category: "Lecture notes", tags: ["kinetics", "rate law"],
    description: "How to determine reaction order from experimental data.",
    content: "A rate law has the form rate = k[A]^m[B]^n. The orders m and n are found experimentally, not from the balanced equation.\n\nMethod of initial rates: double [A] while holding [B] constant. If the rate doubles, m = 1. If it quadruples, m = 2. If it does not change, m = 0.",
  },
  {
    title: "Vector spaces: definition and examples", topic: "Linear Algebra > Vector spaces", type: "NOTE", difficulty: "INTERMEDIATE", category: "Lecture notes", tags: ["linear algebra", "proofs"],
    description: "The axioms, subspaces and a basis, illustrated with R^n and polynomial spaces.",
    content: "A vector space over a field F is a set V with addition and scalar multiplication that satisfy closure, associativity, commutativity of addition, an additive identity and inverses, and compatible distributive laws.\n\nA subspace is a subset that is itself a vector space under the same operations. To check it, confirm it contains zero and is closed under addition and scalar multiplication.\n\nA basis is a linearly independent spanning set. The number of elements in a basis is the dimension.",
  },
  {
    title: "Linear Algebra (MIT OpenCourseWare)", topic: "Linear Algebra > Eigenvalues", type: "VIDEO", difficulty: "INTERMEDIATE", category: "Reference", tags: ["linear algebra", "eigenvalues", "lectures"],
    description: "Video lectures covering eigenvalues, eigenvectors and diagonalisation.",
    url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
  },
  {
    title: "Limits: an intuitive guide", topic: "Calculus > Limits and continuity", type: "NOTE", difficulty: "BEGINNER", category: "Lecture notes", tags: ["calculus", "limits"],
    description: "What a limit means, how to compute simple ones, and when a function is continuous.",
    content: "The limit of f(x) as x approaches a is L if f(x) can be made as close to L as we like by taking x close enough to a, without needing x = a.\n\nFor polynomials, substitute. For 0/0 forms, factor and cancel, or rationalise. A function is continuous at a if the limit exists, f(a) is defined, and the two are equal.",
  },
  {
    title: "Organelles and their functions", topic: "Cell Biology > Cell structure", type: "NOTE", difficulty: "BEGINNER", category: "Exam preparation", tags: ["cell biology", "organelles"],
    description: "A revision sheet on the main eukaryotic organelles.",
    content: "Nucleus: stores DNA and coordinates gene expression.\nMitochondria: produce ATP through aerobic respiration.\nRough ER: ribosome-studded, synthesises proteins for secretion.\nSmooth ER: lipid synthesis and detoxification.\nGolgi apparatus: modifies, sorts and packages proteins.\nLysosomes: digest macromolecules and worn-out organelles.",
  },
  {
    title: "Mendel's laws and Punnett squares", topic: "Genetics > Mendelian inheritance", type: "NOTE", difficulty: "BEGINNER", category: "Practice problems", tags: ["genetics", "inheritance"],
    description: "Segregation, independent assortment and how to read a Punnett square.",
    content: "Law of segregation: each organism carries two alleles for a trait and passes one to each gamete.\nLaw of independent assortment: alleles of different genes are inherited independently (when the genes are on different chromosomes).\n\nCross Aa x Aa gives AA, Aa, Aa, aa: a 3:1 phenotype ratio when A is dominant.",
  },
  {
    title: "Kirchhoff's laws and nodal analysis", topic: "Electrical Engineering > Circuit analysis", type: "NOTE", difficulty: "INTERMEDIATE", category: "Lecture notes", tags: ["circuits", "kirchhoff"],
    description: "How to set up and solve resistive circuits with KCL, KVL and node voltages.",
    content: "Kirchhoff's current law: the algebraic sum of currents entering a node is zero.\nKirchhoff's voltage law: the algebraic sum of voltages around any closed loop is zero.\n\nNodal analysis: choose a reference node, write KCL at each remaining node using node voltages and Ohm's law, then solve the linear system.",
  },
  {
    title: "Free-body diagrams and static equilibrium", topic: "Mechanical Engineering > Statics", type: "NOTE", difficulty: "BEGINNER", category: "Lecture notes", tags: ["statics", "equilibrium"],
    description: "Drawing free-body diagrams and applying the equilibrium equations.",
    content: "Isolate the body, replace every support and contact with the force it exerts, and add weights. For a body in 2D equilibrium, the sum of forces in x is zero, the sum of forces in y is zero, and the sum of moments about any point is zero.",
  },
  {
    title: "Sample PDF: Thermodynamics problem set", topic: "Thermodynamics > Laws of thermodynamics", type: "PDF", difficulty: "INTERMEDIATE", category: "Practice problems", tags: ["thermodynamics", "problem set"], status: "DRAFT",
    description: "Placeholder entry. Replace the URL with a real PDF in the admin dashboard, then publish.",
    url: "https://example.com/thermodynamics-problem-set.pdf",
  },
  {
    title: "Sample download: Titration lab data sheet", topic: "Physical Chemistry > Chemical kinetics", type: "DOWNLOAD", difficulty: "BEGINNER", category: "Practice problems", tags: ["lab", "template"], status: "DRAFT",
    description: "Placeholder entry. Replace the URL with a real file in the admin dashboard, then publish.",
    url: "https://example.com/titration-data-sheet.xlsx",
  },
];

async function main() {
  let admin = null;
  const { SEED_ADMIN_EMAIL: email, SEED_ADMIN_PASSWORD: password, SEED_ADMIN_NAME: name } = process.env;
  if (email && password) {
    if (password.length < 8) throw new Error("SEED_ADMIN_PASSWORD must be at least 8 characters.");
    admin = await prisma.user.upsert({
      where: { email: email.toLowerCase() },
      update: { role: "ADMIN" },
      create: { email: email.toLowerCase(), name: name || "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log(`Admin account ready: ${admin.email}`);
  } else {
    console.warn("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set: skipping admin account.");
  }

  const topics = new Map();
  for (const [branchName, branch] of Object.entries(TAXONOMY)) {
    const b = await prisma.scienceBranch.upsert({
      where: { slug: slugify(branchName) },
      update: { description: branch.description },
      create: { name: branchName, slug: slugify(branchName), description: branch.description },
    });
    for (const [subjectName, topicNames] of Object.entries(branch.subjects)) {
      const s = await prisma.subject.upsert({
        where: { branchId_slug: { branchId: b.id, slug: slugify(subjectName) } },
        update: {},
        create: { name: subjectName, slug: slugify(subjectName), branchId: b.id },
      });
      for (const topicName of topicNames) {
        const t = await prisma.topic.upsert({
          where: { subjectId_slug: { subjectId: s.id, slug: slugify(topicName) } },
          update: {},
          create: { name: topicName, slug: slugify(topicName), subjectId: s.id },
        });
        topics.set(`${subjectName} > ${topicName}`, t.id);
      }
    }
  }

  const categories = new Map();
  for (const name of CATEGORIES) {
    const c = await prisma.category.upsert({ where: { slug: slugify(name) }, update: {}, create: { name, slug: slugify(name) } });
    categories.set(name, c.id);
  }

  for (const r of RESOURCES) {
    const status = r.status ?? "PUBLISHED";
    const tags = r.tags.map((t) => ({ where: { slug: slugify(t) }, create: { name: t, slug: slugify(t) } }));
    const data = {
      title: r.title, description: r.description, content: r.content ?? null, type: r.type, url: r.url ?? null,
      difficulty: r.difficulty, status, publishedAt: status === "PUBLISHED" ? new Date() : null,
      topicId: topics.get(r.topic), categoryId: categories.get(r.category), authorId: admin?.id ?? null,
    };
    if (!data.topicId) throw new Error(`Unknown topic for "${r.title}": ${r.topic}`);
    await prisma.resource.upsert({
      where: { slug: slugify(r.title) },
      update: {},
      create: { ...data, slug: slugify(r.title), tags: { connectOrCreate: tags } },
    });
  }
  console.log(`Seeded ${Object.keys(TAXONOMY).length} branches and ${RESOURCES.length} resources.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
