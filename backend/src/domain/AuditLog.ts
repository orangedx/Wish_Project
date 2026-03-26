export interface IAuditEntry {
  timestamp: Date;
  itemID: string;
  action: string;
  realName: string;
  displayName: string;
  hash: string;
  prevHash: string;
}

export class AuditEntry implements IAuditEntry {
  constructor(
    public timestamp: Date,
    public itemID: string,
    public action: string,
    public realName: string,
    public displayName: string,
    public hash: string = "",
    public prevHash: string = ""
  ) {}
}
