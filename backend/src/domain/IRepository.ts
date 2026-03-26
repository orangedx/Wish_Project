import { Item } from "./Item";
import { AuditEntry } from "./AuditLog";

export interface IRepository {
  getItems(): Item[];
  getItemById(id: string): Item | null;
  saveItem(item: Item): void;
  getLatestAuditLog(): AuditEntry | null;
  addAuditLog(entry: AuditEntry): void;
}
