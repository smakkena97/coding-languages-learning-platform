import pg from 'pg';

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}

const pool = new Pool({ connectionString: databaseUrl });

const contentByTrack = {
  python: {
    foundations: 'Python basics, variables, and interpreter workflow.',
    syntax: 'Control flow, data structures, and functions in Python.',
    practice: 'Hands-on exercises using lists, dicts, and loops.',
    mini_project: 'CLI task tracker project with file persistence.'
  },
  sql: {
    foundations: 'Databases, tables, rows, and relational concepts.',
    syntax: 'SELECT, WHERE, ORDER BY, GROUP BY, HAVING.',
    practice: 'Joins and aggregations with practical query drills.',
    mini_project: 'Analytics queries for product and growth metrics.'
  },
  javascript: {
    foundations: 'JS runtime model, variables, and basic operators.',
    syntax: 'Functions, objects, arrays, and async fundamentals.',
    practice: 'DOM/event exercises and fetch-based tasks.',
    mini_project: 'Interactive single-page utility app.'
  },
  go: {
    foundations: 'Go tooling, types, and package structure.',
    syntax: 'Structs, interfaces, methods, and error handling.',
    practice: 'Concurrency exercises with goroutines/channels.',
    mini_project: 'REST API mini-service with in-memory store.'
  }
};

const quizByTrack = {
  python: [
    { q: 'Which keyword defines a function?', options: ['func', 'def', 'fn'], answer: 'def' },
    { q: 'Which type is mutable?', options: ['tuple', 'string', 'list'], answer: 'list' }
  ],
  sql: [
    { q: 'Which clause filters groups?', options: ['WHERE', 'HAVING', 'ORDER BY'], answer: 'HAVING' },
    { q: 'Which join keeps all left rows?', options: ['LEFT JOIN', 'INNER JOIN', 'CROSS JOIN'], answer: 'LEFT JOIN' }
  ],
  javascript: [
    { q: 'Which creates block-scoped variables?', options: ['var', 'let', 'global'], answer: 'let' },
    { q: 'Which object handles async HTTP in browser?', options: ['fetch', 'axios', 'request'], answer: 'fetch' }
  ],
  go: [
    { q: 'Which keyword starts a goroutine?', options: ['go', 'async', 'spawn'], answer: 'go' },
    { q: 'Which type stores key-value pairs?', options: ['slice', 'map', 'array'], answer: 'map' }
  ]
};

const run = async () => {
  const tracks = await pool.query('SELECT id, slug FROM tracks');

  for (const track of tracks.rows) {
    const mapping = contentByTrack[track.slug];
    if (!mapping) {
      continue;
    }

    const moduleRows = await pool.query(
      'SELECT id, type, title FROM modules WHERE track_id = $1 AND type != $2',
      [track.id, 'final_quiz']
    );

    for (const module of moduleRows.rows) {
      const content = mapping[module.type] ?? `Practice module for ${track.slug}`;
      await pool.query(
        `INSERT INTO lessons (module_id, title, content_markdown, position)
         VALUES ($1, $2, $3, 1)
         ON CONFLICT (module_id, position) DO UPDATE
           SET title = EXCLUDED.title,
               content_markdown = EXCLUDED.content_markdown`,
        [module.id, `${module.title}: ${track.slug.toUpperCase()}`, content]
      );
    }

    const finalQuiz = await pool.query(
      'SELECT id FROM modules WHERE track_id = $1 AND type = $2 LIMIT 1',
      [track.id, 'final_quiz']
    );

    if (finalQuiz.rowCount) {
      const moduleId = finalQuiz.rows[0].id;
      const existing = await pool.query('SELECT id FROM quizzes WHERE module_id = $1 LIMIT 1', [moduleId]);
      if (existing.rowCount) {
        await pool.query('UPDATE quizzes SET title = $1, questions = $2::jsonb WHERE id = $3', [
          `${track.slug.toUpperCase()} Final Quiz`,
          JSON.stringify(quizByTrack[track.slug] ?? []),
          existing.rows[0].id
        ]);
      } else {
        await pool.query(
          `INSERT INTO quizzes (module_id, title, questions)
           VALUES ($1, $2, $3::jsonb)`,
          [moduleId, `${track.slug.toUpperCase()} Final Quiz`, JSON.stringify(quizByTrack[track.slug] ?? [])]
        );
      }
    }
  }

  console.log('Demo lessons and quizzes seeded.');
};

run()
  .then(() => pool.end())
  .catch((error) => {
    console.error(error);
    pool.end().finally(() => process.exit(1));
  });
