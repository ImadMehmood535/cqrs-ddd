export const PROJECT_DETAILS_CLIENT = Symbol('PROJECT_DETAILS_CLIENT');

export interface IProjectDetailsClient {
  /**
   * Project an event is attached to, looked up by name. Returns null when the
   * lookup fails: an event listing must still render without it.
   *
   * The name is sent untrimmed because the projects service matches
   * `project_name` exactly, leading and trailing spaces included.
   */
  findByName(projectName: string, authorization?: string): Promise<unknown>;
}
