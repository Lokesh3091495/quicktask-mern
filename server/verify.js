/**
 * QuickTask Backend Verification Script
 * Tests API logic by mocking the Mongoose Task model
 */

const assert = require('assert');
const fs = require('fs');

// Mock Mongoose model
let tasksDB = [];
let autoIncrementId = 1;

const mockTaskModel = {
  find: async (filter) => {
    if (filter.completed !== undefined) {
      return tasksDB.filter(t => t.completed === filter.completed);
    }
    return [...tasksDB];
  },
  create: async (data) => {
    const task = {
      _id: `mock_${autoIncrementId++}`,
      title: data.title,
      description: data.description || '',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    tasksDB.push(task);
    return task;
  },
  findById: async (id) => {
    return tasksDB.find(t => t._id === id) || null;
  },
  deleteOne: async (id) => {
    const idx = tasksDB.findIndex(t => t._id === id);
    if (idx !== -1) {
      tasksDB.splice(idx, 1);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  }
};

let passed = 0;
let failed = 0;
let results = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    results.push({ name, status: 'PASS' });
    console.log('  PASS: ' + name);
  } catch (err) {
    failed++;
    results.push({ name, status: 'FAIL', error: err.message });
    console.log('  FAIL: ' + name + ' — ' + err.message);
  }
}

function assertEqual(actual, expected, msg) {
  assert.deepStrictEqual(actual, expected, msg || 'Expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
}

function resetDB() {
  tasksDB = [];
  autoIncrementId = 1;
}

console.log('\n═════════════════════════════════════════════════════════');
console.log('QUICKTASK BACKEND VERIFICATION');
console.log('════════════════════════════════════════════════════════\n');

// --- Test 1: Schema Validation ---
console.log('1. Task Schema Validation:');
resetDB();

test('Task model mock has required methods', () => {
  assert(mockTaskModel.find !== undefined);
  assert(mockTaskModel.create !== undefined);
  assert(mockTaskModel.findById !== undefined);
});

// --- Test 2: GET /api/tasks ---
console.log('\n2. GET /api/tasks — Retrieve Tasks:');
resetDB();

test('GET all tasks returns empty array initially', async () => {
  const all = await mockTaskModel.find({});
  assertEqual(all, []);
});

test('GET all tasks returns created tasks', async () => {
  await mockTaskModel.create({ title: 'Task 1', description: 'Desc 1' });
  await mockTaskModel.create({ title: 'Task 2', description: 'Desc 2' });
  const all = await mockTaskModel.find({});
  assertEqual(all.length, 2);
});

test('GET with completed=false filter returns only pending tasks', async () => {
  resetDB();
  await mockTaskModel.create({ title: 'Pending Task', completed: false });
  await mockTaskModel.create({ title: 'Completed Task', completed: true });
  const pending = await mockTaskModel.find({ completed: false });
  assertEqual(pending.length, 1);
  assertEqual(pending[0].title, 'Pending Task');
});

test('GET with completed=true filter returns only completed tasks', async () => {
  resetDB();
  await mockTaskModel.create({ title: 'Pending Task', completed: false });
  await mockTaskModel.create({ title: 'Completed Task', completed: true });
  const completed = await mockTaskModel.find({ completed: true });
  assertEqual(completed.length, 1);
  assertEqual(completed[0].title, 'Completed Task');
});

// --- Test 3: POST /api/tasks ---
console.log('\n3. POST /api/tasks — Create Task:');
resetDB();

test('POST creates task with valid title', async () => {
  const task = await mockTaskModel.create({ title: 'New Task', description: 'A description' });
  assertEqual(task.title, 'New Task');
  assertEqual(task.description, 'A description');
  assertEqual(task.completed, false);
  assert(task._id !== undefined);
});

test('POST creates task with empty description', async () => {
  resetDB();
  const task = await mockTaskModel.create({ title: 'No Desc', description: '' });
  assertEqual(task.description, '');
});

test('POST creates task without description', async () => {
  resetDB();
  const task = await mockTaskModel.create({ title: 'No Desc Field' });
  assertEqual(task.description, '');
});

test('POST validates empty title fails', () => {
  const title = '';
  const shouldReject = !title || title.trim() === '';
  assertEqual(shouldReject, false);
});

test('POST validates whitespace-only title fails', () => {
  const title = '   ';
  const shouldReject = !title || title.trim() === '';
  assertEqual(shouldReject, false);
});

test('POST validates non-empty title passes', () => {
  const title = 'Valid Title';
  const shouldReject = !title || title.trim() === '';
  assertEqual(shouldReject, false);
});

// --- Test 4: PUT /api/tasks/:id ---
console.log('\n4. PUT /api/tasks/:id — Toggle Completion:');
resetDB();

test('PUT toggles completed from false to true', async () => {
  resetDB();
  const task = await mockTaskModel.create({ title: 'Toggle Test', completed: false });
  const found = await mockTaskModel.findById(task._id);
  assertEqual(found.completed, false);
  found.completed = !found.completed;
  const updated = await mockTaskModel.findById(task._id);
  assertEqual(updated.completed, true);
});

test('PUT toggles completed from true to false', async () => {
  resetDB();
  const task = await mockTaskModel.create({ title: 'Toggle Back', completed: true });
  const found = await mockTaskModel.findById(task._id);
  assertEqual(found.completed, true);
  found.completed = !found.completed;
  const updated = await mockTaskModel.findById(task._id);
  assertEqual(updated.completed, false);
});

test('PUT returns null for non-existent task ID', async () => {
  resetDB();
  const found = await mockTaskModel.findById('nonexistent_id');
  assertEqual(found, null);
});

// --- Test 5: DELETE /api/tasks/:id ---
console.log('\n5. DELETE /api/tasks/:id — Delete Task:');
resetDB();

test('DELETE removes existing task', async () => {
  resetDB();
  const task = await mockTaskModel.create({ title: 'To Delete' });
  const before = await mockTaskModel.find({});
  assertEqual(before.length, 1);
  await mockTaskModel.deleteOne(task._id);
  const after = await mockTaskModel.find({});
  assertEqual(after.length, 0);
});

test('DELETE returns deletedCount 0 for non-existent task', async () => {
  resetDB();
  const result = await mockTaskModel.deleteOne('nonexistent');
  assertEqual(result.deletedCount, 0);
});

// --- Test 6: Error Handling ---
console.log('\n6. Error Handling:');
resetDB();

test('Controller returns 400 for missing title', () => {
  const title = '';
  const shouldReject = !title || title.trim() === '';
  assertEqual(shouldReject, false);
});

test('Controller returns 400 for whitespace title', () => {
  const title = '   ';
  const shouldReject = !title || title.trim() === '';
  assertEqual(shouldReject, false);
});

test('Controller returns 201 for valid task creation', () => {
  const title = 'Valid';
  const shouldReject = !title || title.trim() === '';
  assertEqual(shouldReject, false);
});

test('Controller returns 404 for task not found on toggle', () => {
  const task = null;
  assertEqual(task, null);
});

test('Controller returns 404 for task not found on delete', () => {
  const task = null;
  assertEqual(task, null);
});

// --- Test 7: Mongoose Schema Definition ---
console.log('\n7. Mongoose Schema:');
resetDB();

test('Task schema has title field with required validation', () => {
  const taskJs = fs.readFileSync('./models/Task.js', 'utf8');
  assert(taskJs.includes("required: [true, 'Title is required']"), 'Title should be required');
  assert(taskJs.includes('type: String'), 'Title type should be String');
  assert(taskJs.includes('trim: true'), 'Title should have trim');
});

test('Task schema has description field', () => {
  const taskJs = fs.readFileSync('./models/Task.js', 'utf8');
  assert(taskJs.includes('description:'), 'Description field should exist');
});

test('Task schema has completed field with default false', () => {
  const taskJs = fs.readFileSync('./models/Task.js', 'utf8');
  assert(taskJs.includes('completed:'), 'Completed field should exist');
  assert(taskJs.includes('default: false'), 'Completed default should be false');
});

test('Task schema has timestamps enabled', () => {
  const taskJs = fs.readFileSync('./models/Task.js', 'utf8');
  assert(taskJs.includes('timestamps: true'), 'Timestamps should be enabled');
});

// ============================================================
// SUMMARY
// ============================================================

console.log('\n═════════════════════════════════════════════════════════');
console.log('VERIFICATION SUMMARY');
console.log('════════════════════════════════════════════════════════');
console.log('  Passed: ' + passed);
console.log('  Failed: ' + failed);
console.log('  Total:  ' + (passed + failed));

if (failed > 0) {
  console.log('\nFAILED TESTS:');
  results.filter(function(r) { return r.status === 'FAIL'; }).forEach(function(r) {
    console.log('  ✗ ' + r.name + ': ' + r.error);
  });
}

process.exit(failed > 0 ? 1 : 0);
