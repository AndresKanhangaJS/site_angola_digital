import * as migration_20261207_213353_initial from './20261207_213353_initial';
import * as migration_20261207_223148_novas_areas_de_actuacao from './20261207_223148_novas_areas_de_actuacao';

export const migrations = [
  {
    up: migration_20261207_213353_initial.up,
    down: migration_20261207_213353_initial.down,
    name: '20261207_213353_initial',
  },
  {
    up: migration_20261207_223148_novas_areas_de_actuacao.up,
    down: migration_20261207_223148_novas_areas_de_actuacao.down,
    name: '20261207_223148_novas_areas_de_actuacao'
  },
];
