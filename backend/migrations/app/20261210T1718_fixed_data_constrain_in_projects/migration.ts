#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0fb9be6fbf4c84ace0227be09cf4165575aabbbeb17ad3de866baf1b57a991be/contract';
import startContract from '../../snapshots/0fb9be6fbf4c84ace0227be09cf4165575aabbbeb17ad3de866baf1b57a991be/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/81076911f646edbb682a8296e35ec13562a2962fe70256467dbbe664f6b3e025/contract';
import endContract from '../../snapshots/81076911f646edbb682a8296e35ec13562a2962fe70256467dbbe664f6b3e025/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addUnique({
        schema: 'public',
        table: 'Projects',
        constraint: 'Projects_name_key',
        columns: ['name'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
