db = db.getSiblingDB('academic_course_planner');

db.coursecontents.createIndex({ courseCode: 1 });
db.coursecontents.createIndex({ title: 'text', body: 'text', tags: 'text', courseCode: 'text' });
db.auditlogs.createIndex({ actorEmail: 1, createdAt: -1 });

db.coursecontents.updateOne(
  { courseCode: 'CS210', title: 'REST API Development Notes' },
  {
    $set: {
      courseCode: 'CS210',
      title: 'REST API Development Notes',
      body: 'Frontend, gateway, Spring Boot, Node.js, PostgreSQL and MongoDB integration overview.',
      tags: ['rest', 'integration', 'full-stack'],
      source: 'seed',
      updatedAt: new Date(),
    },
    $setOnInsert: { createdAt: new Date() },
  },
  { upsert: true },
);

db.auditlogs.updateOne(
  { actorEmail: 'admin@klu.edu', action: 'SEED_MONGO_CONTENT' },
  {
    $set: {
      actorEmail: 'admin@klu.edu',
      action: 'SEED_MONGO_CONTENT',
      entityType: 'CourseContent',
      entityId: 'CS210',
      metadata: { source: 'db/mongo-seed.js' },
      updatedAt: new Date(),
    },
    $setOnInsert: { createdAt: new Date() },
  },
  { upsert: true },
);
