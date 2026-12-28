import { readProjectFile } from "@/lib/source-files";

/** Source of a file under `src/`, so its code can be shown on a docs page. */
export const getComponentCode = async (sourcePath: string) => {
  try {
    return await readProjectFile(sourcePath);
  } catch (error) {
    console.error("Error reading component code:", error);
    return "// Error loading component code";
  }
};
