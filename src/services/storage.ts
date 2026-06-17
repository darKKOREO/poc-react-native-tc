import AsyncStorage from '@react-native-async-storage/async-storage';
import { OfflineScProject } from '../screens/ScAsset/data';

const SC_PROJECTS_KEY = 'sc_projects_offline';

export const saveOfflineScProjects = (projects: OfflineScProject[]) =>
  AsyncStorage.setItem(SC_PROJECTS_KEY, JSON.stringify(projects));

export const loadOfflineScProjects = async (): Promise<OfflineScProject[] | null> => {
  const raw = await AsyncStorage.getItem(SC_PROJECTS_KEY);
  return raw ? JSON.parse(raw) : null;
};

export const hasOfflineScProjects = async (): Promise<boolean> => {
  const raw = await AsyncStorage.getItem(SC_PROJECTS_KEY);
  return raw !== null;
};
