import * as migration_20261201_024801 from './20261201_024801';
import * as migration_20261203_162406 from './20261203_162406';

export const migrations = [
  {
    up: migration_20261201_024801.up,
    down: migration_20261201_024801.down,
    name: '20261201_024801',
  },
  {
    up: migration_20261203_162406.up,
    down: migration_20261203_162406.down,
    name: '20261203_162406'
  },
];
