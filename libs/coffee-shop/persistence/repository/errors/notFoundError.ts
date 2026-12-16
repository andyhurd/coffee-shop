export class NotFoundError extends Error {
  constructor(
    message: string,
    public readonly resourceId?: string,
  ) {
    super(message);
    this.name = "NotFoundError";
  }
}
