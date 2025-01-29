export class Workspace {
  public id: string
  public name: string
  private static sessions: Map<string, string> = new Map()

  constructor({ id, name }: { id: string, name: string }) {
    this.id = id
    this.name = name
  }
}
