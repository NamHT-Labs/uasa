import { expect, it } from 'vitest';
import { FolderLibrary } from '../../src/modules/assistant/index.ts';

// A server started from another folder must not answer "nothing found" to everything.
it('does not start without its documents', () => {
  expect(() => new FolderLibrary('no-such-folder')).toThrow(/no-such-folder/);
});
