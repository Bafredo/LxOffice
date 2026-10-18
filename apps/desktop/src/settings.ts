export interface AppSettings {
  autoSaveEnabled: boolean;
  autoSaveIntervalSec: number;
}

export const defaultAppSettings: AppSettings = {
  autoSaveEnabled: true,
  autoSaveIntervalSec: 2,
};
