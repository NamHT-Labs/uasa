/** A failure the user can fix. It is shown as one line, without a stack. */
export class UserError extends Error {
  override name = 'UserError';
}
