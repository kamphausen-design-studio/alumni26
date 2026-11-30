import type { InstanceConfig, Theme } from '../domain/types';
import hafen from './themes/hafen.json';
import nacht from './themes/nacht.json';
import standard from './themes/standard.json';
import instanceList from './instances.json';

export const themes: Theme[] = [standard, hafen, nacht];
export const instances = instanceList as InstanceConfig[];
