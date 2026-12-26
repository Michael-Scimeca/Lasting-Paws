import path from "path";

/**
 * Where orders, settings and stock counts are kept.
 *
 * Next to the app by default. A host wipes the app's own folder each time a
 * new version goes up, so there DATA_DIR names the disk that is kept.
 */
export const DATA_DIR = process.env.DATA_DIR?.trim() || process.cwd();

export const dataPath = (...parts: string[]) => path.join(DATA_DIR, ...parts);
