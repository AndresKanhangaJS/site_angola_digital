import * as migration_20261207_213353_initial from './20261207_213353_initial';
import * as migration_20261207_223148_novas_areas_de_actuacao from './20261207_223148_novas_areas_de_actuacao';
import * as migration_20261207_234734_contador_visualizacoes from './20261207_234734_contador_visualizacoes';
import * as migration_20261219_085630_perfil_superadmin from './20261219_085630_perfil_superadmin';
import * as migration_20261222_022822_retencao_de_dados from './20261222_022822_retencao_de_dados';

export const migrations = [
  {
    up: migration_20261207_213353_initial.up,
    down: migration_20261207_213353_initial.down,
    name: '20261207_213353_initial',
  },
  {
    up: migration_20261207_223148_novas_areas_de_actuacao.up,
    down: migration_20261207_223148_novas_areas_de_actuacao.down,
    name: '20261207_223148_novas_areas_de_actuacao',
  },
  {
    up: migration_20261207_234734_contador_visualizacoes.up,
    down: migration_20261207_234734_contador_visualizacoes.down,
    name: '20261207_234734_contador_visualizacoes',
  },
  {
    up: migration_20261219_085630_perfil_superadmin.up,
    down: migration_20261219_085630_perfil_superadmin.down,
    name: '20261219_085630_perfil_superadmin',
  },
  {
    up: migration_20261222_022822_retencao_de_dados.up,
    down: migration_20261222_022822_retencao_de_dados.down,
    name: '20261222_022822_retencao_de_dados'
  },
];
