export type OnCommit = (fn: () => void) => void;

export interface SqliteStatement {
  run: (...params: unknown[]) => unknown;
  get: (...params: unknown[]) => unknown;
  all: (...params: unknown[]) => unknown[];
}

export interface SqliteTx {
  prepare: (sql: string) => SqliteStatement;
  exec: (sql: string) => void;
}

export interface SqliteDb {
  prepare: (sql: string) => SqliteStatement;
  exec: (sql: string) => void;
}

export const runInTransaction = <T>(
  db: SqliteDb,
  fn: (tx: SqliteTx, onCommit: OnCommit) => T,
): T => {
  const afterCommit: Array<() => void> = [];
  const onCommit: OnCommit = (callback) => {
    afterCommit.push(callback);
  };

  // Use IMMEDIATE so write lock acquisition happens upfront rather than mid-transaction
  db.exec("BEGIN IMMEDIATE");

  try {
    const tx: SqliteTx = {
      prepare: (sql) => db.prepare(sql),
      exec: (sql) => db.exec(sql),
    };

    const result = fn(tx, onCommit);
    db.exec("COMMIT");

    for (const emit of afterCommit) {
      emit();
    }

    return result;
  } catch (err: unknown) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // Preserve the original failure reason if rollback itself encounters an issue
    }
    throw err;
  }
};
