import { IRepository } from "../domain/IRepository";
import { Item, ItemStatus } from "../domain/Item";
import { AuditEntry } from "../domain/AuditLog";
import { HashService } from "./HashService";

export class SheetsRepository implements IRepository {
  private ss: GoogleAppsScript.Spreadsheet.Spreadsheet;
  private wishlistSheet: GoogleAppsScript.Spreadsheet.Sheet;
  private auditSheet: GoogleAppsScript.Spreadsheet.Sheet;

  constructor() {
    this.ss = SpreadsheetApp.getActiveSpreadsheet();
    this.wishlistSheet = this.ss.getSheetByName("Wishlist")!;
    this.auditSheet = this.ss.getSheetByName("AuditLog")!;
  }

  public getItems(): Item[] {
    const data = this.wishlistSheet.getDataRange().getValues();
    const headers = data.shift(); // Remove headers
    return data.map(row => new Item(
      row[0], // itemID
      row[1], // category
      row[2], // title
      row[3], // description
      row[4], // priceHint
      row[5] as ItemStatus, // status
      new Date(row[6]) // lastUpdated
    ));
  }

  public getItemById(id: string): Item | null {
    const items = this.getItems();
    return items.find(item => item.itemID === id) || null;
  }

  public saveItem(item: Item): void {
    const data = this.wishlistSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === item.itemID) {
        const range = this.wishlistSheet.getRange(i + 1, 1, 1, 7);
        range.setValues([[
          item.itemID,
          item.category,
          item.title,
          item.description,
          item.priceHint,
          item.status,
          new Date()
        ]]);
        return;
      }
    }
  }

  public getLatestAuditLog(): AuditEntry | null {
    const lastRow = this.auditSheet.getLastRow();
    if (lastRow <= 1) return null;
    const row = this.auditSheet.getRange(lastRow, 1, 1, 7).getValues()[0];
    return new AuditEntry(
      new Date(row[0]),
      row[1],
      row[2],
      row[3],
      row[4],
      row[5], // hash
      row[6]  // prevHash
    );
  }

  public addAuditLog(entry: AuditEntry): void {
    const prevEntry = this.getLatestAuditLog();
    const prevHash = prevEntry ? prevEntry.hash : "0000000000000000000000000000000000000000";
    
    // Prepare data for hashing (excluding the hash field itself)
    const dataToHash = [
      entry.timestamp.toISOString(),
      entry.itemID,
      entry.action,
      entry.realName,
      entry.displayName
    ];
    
    const currentHash = HashService.compute(prevHash, dataToHash);
    
    this.auditSheet.appendRow([
      entry.timestamp,
      entry.itemID,
      entry.action,
      entry.realName,
      entry.displayName,
      currentHash,
      prevHash
    ]);
  }
}
