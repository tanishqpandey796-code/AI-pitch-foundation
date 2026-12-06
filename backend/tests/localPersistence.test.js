import './setupTestEnv.js';
import fs from 'node:fs';
import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import {
  DEFAULT_LOCAL_DB_PATH,
  gracefulStopLocalMongod,
  startLocalDiskMongo,
} from '../src/config/localDatabase.js';

const persistenceCheckSchema = new mongoose.Schema(
  {
    probeId: { type: String, required: true, unique: true },
    payload: { type: String, required: true },
  },
  { timestamps: true }
);

describe('Disk-Backed Local MongoDB Persistence Verification', () => {
  let activeMongod = null;

  after(async () => {
    await gracefulStopLocalMongod(activeMongod);
    activeMongod = null;
  });

  it('persists records across MongoDB stop and restart using backend/.data/mongodb', async () => {
    // 1. Start disk-backed local MongoDB (WiredTiger)
    const firstRun = await startLocalDiskMongo({
      dbPath: DEFAULT_LOCAL_DB_PATH,
      dbName: 'direct_services',
    });
    activeMongod = firstRun.mongod;
    await mongoose.connect(firstRun.localUri);

    const PersistenceProbe =
      mongoose.models.PersistenceProbe ||
      mongoose.model('PersistenceProbe', persistenceCheckSchema);

    // 2. Create a test database record
    const probeId = `probe_${Date.now()}`;
    const created = await PersistenceProbe.create({
      probeId,
      payload: 'persisted-across-restart',
    });
    assert.equal(created.probeId, probeId);

    // 3. Flush WiredTiger and stop MongoDB cleanly without deleting database files
    await gracefulStopLocalMongod(activeMongod);
    activeMongod = null;

    const dbFilesAfterStop = fs.readdirSync(DEFAULT_LOCAL_DB_PATH);
    assert.ok(
      dbFilesAfterStop.length > 0,
      'Expected WiredTiger database files to remain in backend/.data/mongodb'
    );

    // 4. Restart MongoDB using the exact same dbPath
    const secondRun = await startLocalDiskMongo({
      dbPath: DEFAULT_LOCAL_DB_PATH,
      dbName: 'direct_services',
    });
    activeMongod = secondRun.mongod;
    await mongoose.connect(secondRun.localUri);

    // 5. Read the previously created record and 6. confirm it still exists
    const found = await PersistenceProbe.findOne({ probeId });
    assert.ok(found, 'Expected test record to survive MongoDB restart');
    assert.equal(found.payload, 'persisted-across-restart');

    // Cleanly stop and preserve backend/.data/mongodb directory and files on disk
    await gracefulStopLocalMongod(activeMongod);
    activeMongod = null;
    assert.equal(fs.existsSync(DEFAULT_LOCAL_DB_PATH), true);
  });
});
