#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/554ab4634a51eb5de342b6b598708ba83cc6de828326e9970362fb30023abd9a/contract';
import endContract from '../../snapshots/554ab4634a51eb5de342b6b598708ba83cc6de828326e9970362fb30023abd9a/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c499b6cee9c5210cd7bc848b3bb60bbb3c643ac15ae337f3174c11044ec104d5/contract';
import startContract from '../../snapshots/c499b6cee9c5210cd7bc848b3bb60bbb3c643ac15ae337f3174c11044ec104d5/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'Vulnerabilities' }),
      this.dropTable({ schema: 'public', table: 'Dependencies' }),
      this.dropTable({ schema: 'public', table: 'Scans' }),
      this.dropTable({ schema: 'public', table: 'DependencyFiles' }),
      this.dropTable({ schema: 'public', table: 'Projects' }),
      this.createTable({
        schema: 'public',
        table: 'DependencyFile',
        columns: [
          col('fileType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('originalName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('projectId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('sha256', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sizeBytes', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('storagePath', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('uploadedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Finding',
        columns: [
          col('fixedVersion', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('scanDependencyId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('vulnerabilityId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['scanDependencyId', 'vulnerabilityId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Project',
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
      this.createTable({
        schema: 'public',
        table: 'Scan',
        columns: [
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('errorMessage', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('fileId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('totalDependencies', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('vulnerableCount', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Scan_status_check_48358bb5',
            sql`"status" IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ScanDependency',
        columns: [
          col('ecosystem', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('isDev', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('isDirect', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('scanId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('version', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Vulnerability',
        columns: [
          col('aliases', 'text[]', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('cvssVector', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('details', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('modifiedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('osvId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('publishedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('rawData', 'json', { notNull: true, codecRef: { codecId: 'pg/json@1' } }),
          col('severity', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('summary', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['osvId']),
          checkExpression(
            'Vulnerability_aliases_elem_not_null_3676266c',
            sql`array_position("aliases", NULL) IS NULL`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'DependencyFile',
        constraint: 'DependencyFile_storagePath_key',
        columns: ['storagePath'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Project',
        constraint: 'Project_user_id_name_key',
        columns: ['user_id', 'name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ScanDependency',
        constraint: 'ScanDependency_scanId_ecosystem_name_version_key',
        columns: ['scanId', 'ecosystem', 'name', 'version'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DependencyFile',
        index: 'DependencyFile_projectId_idx_a96e4d92',
        columns: ['projectId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Finding',
        index: 'Finding_scanDependencyId_idx_4b97241f',
        columns: ['scanDependencyId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Finding',
        index: 'Finding_vulnerabilityId_idx_faa933fd',
        columns: ['vulnerabilityId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Project',
        index: 'Project_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Scan',
        index: 'Scan_fileId_createdAt_idx_cf42ab33',
        columns: ['fileId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Scan',
        index: 'Scan_fileId_idx_9a9e456b',
        columns: ['fileId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ScanDependency',
        index: 'ScanDependency_scanId_idx_7c201901',
        columns: ['scanId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DependencyFile',
        foreignKey: {
          name: 'DependencyFile_projectId_fkey',
          columns: ['projectId'],
          references: { schema: 'public', table: 'Project', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Finding',
        foreignKey: {
          name: 'Finding_scanDependencyId_fkey',
          columns: ['scanDependencyId'],
          references: { schema: 'public', table: 'ScanDependency', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Finding',
        foreignKey: {
          name: 'Finding_vulnerabilityId_fkey',
          columns: ['vulnerabilityId'],
          references: { schema: 'public', table: 'Vulnerability', columns: ['osvId'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Project',
        foreignKey: {
          name: 'Project_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Scan',
        foreignKey: {
          name: 'Scan_fileId_fkey',
          columns: ['fileId'],
          references: { schema: 'public', table: 'DependencyFile', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ScanDependency',
        foreignKey: {
          name: 'ScanDependency_scanId_fkey',
          columns: ['scanId'],
          references: { schema: 'public', table: 'Scan', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
