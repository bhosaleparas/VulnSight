#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/554ab4634a51eb5de342b6b598708ba83cc6de828326e9970362fb30023abd9a/contract';
import startContract from '../../snapshots/554ab4634a51eb5de342b6b598708ba83cc6de828326e9970362fb30023abd9a/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d25a6e6562f04dbaba886bcfc0201848927d8c95402856608c1fe84271106501/contract';
import endContract from '../../snapshots/d25a6e6562f04dbaba886bcfc0201848927d8c95402856608c1fe84271106501/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.setDefault({
        schema: 'public',
        table: 'ScanDependency',
        column: col('isDirect', 'bool', {
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'Vulnerability',
        column: 'rawData',
        type: 'jsonb',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
