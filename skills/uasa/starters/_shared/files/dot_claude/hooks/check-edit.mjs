// PostToolUse: runs the fast check on the edited file, so a broken layer rule is reported at once.

import { config, isReady, isSource, projectPath, readInput, reply, run } from './lib.mjs';

const path = projectPath(readInput().tool_input?.file_path);

if (path && config.onEdit && isSource(path) && isReady()) {
  const { ok, timedOut, output } = run(config.onEdit, 50, path);
  // A slow machine is not a mistake in the code: the full check before stopping still runs.
  if (!ok && !timedOut) {
    reply({ decision: 'block', reason: `${path} was saved, but it breaks a project check (${config.onEdit}):\n${output}` });
  }
}
