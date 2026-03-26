import { IRepository } from "../domain/IRepository";
import { ItemStatus } from "../domain/Item";
import { AuditEntry } from "../domain/AuditLog";

export interface ClaimRequest {
  itemID: string;
  realName: string;
  displayName: string;
}

export class ClaimItem {
  constructor(private repo: IRepository) {}

  public execute(request: ClaimRequest): { success: boolean; message: string } {
    const lock = LockService.getScriptLock();
    try {
      // 1. Acquire Lock (Max 10 seconds wait)
      lock.waitLock(10000);
      
      // 2. Fetch Item
      const item = this.repo.getItemById(request.itemID);
      if (!item) {
        return { success: false, message: "Item not found" };
      }
      
      // 3. Validate Status
      if (!item.canBeClaimed()) {
        return { success: false, message: `Item is already ${item.status}` };
      }
      
      // 4. Update Status
      item.status = ItemStatus.LOCKED;
      this.repo.saveItem(item);
      
      // 5. Add Audit Log
      const auditEntry = new AuditEntry(
        new Date(),
        item.itemID,
        "CLAIM_LOCKED",
        request.realName,
        request.displayName
      );
      this.repo.addAuditLog(auditEntry);
      
      return { success: true, message: "Item successfully locked for claim" };
      
    } catch (e) {
      console.error("Lock error or unexpected failure:", e);
      return { success: false, message: "System busy, please try again later" };
    } finally {
      // 6. Release Lock
      lock.releaseLock();
    }
  }
}
