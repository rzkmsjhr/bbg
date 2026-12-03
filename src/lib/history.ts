import fs from 'node:fs';
import path from 'node:path';

interface HistoryEntry {
  timestamp: string;
  prompt: string;
  content: Record<string, any>;
}

function getHistoryFilePath(pageSlug: string): string {
  // Defense in depth: slugs become file names, so never allow path separators or dots.
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pageSlug)) {
    throw new Error(`Invalid page slug for history: ${JSON.stringify(pageSlug)}`);
  }
  const historyDir = path.resolve(process.cwd(), 'src/content/pages/.history');
  if (!fs.existsSync(historyDir)) {
    fs.mkdirSync(historyDir, { recursive: true });
  }
  return path.join(historyDir, `${pageSlug}-history.json`);
}

export function getHistoryStack(pageSlug: string): HistoryEntry[] {
  try {
    const file = getHistoryFilePath(pageSlug);
    if (fs.existsSync(file)) {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    console.error('Error reading history stack:', err);
  }
  return [];
}

export function pushHistorySnapshot(
  pageSlug: string,
  content: Record<string, any>,
  prompt: string
): number {
  try {
    const file = getHistoryFilePath(pageSlug);
    const stack = getHistoryStack(pageSlug);

    stack.push({
      timestamp: new Date().toISOString(),
      prompt,
      content,
    });

    fs.writeFileSync(file, JSON.stringify(stack, null, 2), 'utf8');
    return stack.length;
  } catch (err) {
    console.error('Error pushing history snapshot:', err);
    return 0;
  }
}

export function popHistorySnapshot(
  pageSlug: string
): { content: Record<string, any>; prompt: string; remaining: number } | null {
  try {
    const file = getHistoryFilePath(pageSlug);
    const stack = getHistoryStack(pageSlug);

    if (stack.length === 0) return null;

    const lastEntry = stack.pop()!;
    fs.writeFileSync(file, JSON.stringify(stack, null, 2), 'utf8');

    return {
      content: lastEntry.content,
      prompt: lastEntry.prompt,
      remaining: stack.length,
    };
  } catch (err) {
    console.error('Error popping history snapshot:', err);
    return null;
  }
}

export function getHistoryCount(pageSlug: string): number {
  return getHistoryStack(pageSlug).length;
}
