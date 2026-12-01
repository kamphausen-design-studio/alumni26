import type { InstanceConfig, ModuleId } from './types';

/** Alle Module in der Reihenfolge, in der sie in der Navigation erscheinen. */
export const ALL_MODULES: ModuleId[] = ['finder', 'radar', 'help', 'meetups', 'workshop', 'topics', 'partners'];

export function enabledModules(instance: InstanceConfig): ModuleId[] {
  return ALL_MODULES.filter((m) => instance.modules.includes(m));
}
