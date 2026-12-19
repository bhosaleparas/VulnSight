#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0fb9be6fbf4c84ace0227be09cf4165575aabbbeb17ad3de866baf1b57a991be/contract';
import endContract from '../../snapshots/0fb9be6fbf4c84ace0227be09cf4165575aabbbeb17ad3de866baf1b57a991be/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d25a6e6562f04dbaba886bcfc0201848927d8c95402856608c1fe84271106501/contract';
import startContract from '../../snapshots/d25a6e6562f04dbaba886bcfc0201848927d8c95402856608c1fe84271106501/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'DependencyFile',
        constraint: 'DependencyFile_projectId_fkey',
        kind: 'foreignKey',
      }),
      this.dropTable({ schema: 'public', table: 'Project' }),
      this.createTable({
        schema: 'public',
        table: 'Projects',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('source_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Projects',
        constraint: 'Projects_user_id_name_key',
        columns: ['user_id', 'name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Projects',
        index: 'Projects_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Projects',
        foreignKey: {
          name: 'Projects_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DependencyFile',
        foreignKey: {
          name: 'DependencyFile_projectId_fkey',
          columns: ['projectId'],
          references: { schema: 'public', table: 'Projects', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
