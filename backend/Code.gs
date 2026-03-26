/**
 * 寶寶許願池 - 核心後端 (Code.gs)
 * 實作內容：Clean Architecture, LockService, SHA-256 Chained Hash, Data Masking.
 */

// --- 1. Domain Entities & Enums ---

const ItemStatus = {
  AVAILABLE: "AVAILABLE",
  LOCKED: "LOCKED",
  CLAIMED: "CLAIMED",
  CANCELLED: "CANCELLED"
};

// --- 2. Infrastructure: HashService ---

const HashService = {
  compute: function(prevHash, data) {
    const dataString = prevHash + data.join("|");
    const digest = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      dataString,
      Utilities.Charset.UTF_8
    );
    return digest
      .map(b => (b < 0 ? b + 256 : b).toString(16).padStart(2, '0'))
      .join('');
  }
};

// --- 3. Infrastructure: SheetsRepository ---

class SheetsRepository {
  constructor() {
    this.ss = SpreadsheetApp.getActiveSpreadsheet();
    this.wishlistSheet = this.ss.getSheetByName("Wishlist");
    this.auditSheet = this.ss.getSheetByName("AuditLog");
    
    if (!this.wishlistSheet || !this.auditSheet) {
      throw new Error("Sheet structure not found. Please run setupSheets() first.");
    }
  }

  getItems() {
    const data = this.wishlistSheet.getDataRange().getValues();
    data.shift(); // remove headers
    return data.map(row => ({
      itemID: row[0],
      category: row[1],
      title: row[2],
      description: row[3],
      priceHint: row[4],
      status: row[5],
      lastUpdated: row[6]
    }));
  }

  getItemById(id) {
    return this.getItems().find(i => i.itemID === id) || null;
  }

  saveItem(item) {
    const data = this.wishlistSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === item.itemID) {
        this.wishlistSheet.getRange(i + 1, 6, 1, 2).setValues([[item.status, new Date()]]);
        return;
      }
    }
  }

  getLatestAuditLog() {
    const lastRow = this.auditSheet.getLastRow();
    if (lastRow <= 1) return null;
    const row = this.auditSheet.getRange(lastRow, 1, 1, 7).getValues()[0];
    return { hash: row[5] };
  }

  addAuditLog(entry) {
    const prevEntry = this.getLatestAuditLog();
    const prevHash = prevEntry ? prevEntry.hash : "0000000000000000000000000000000000000000";
    const dataToHash = [
      new Date(entry.timestamp).toISOString(),
      entry.itemID,
      entry.action,
      entry.realName,
      entry.displayName
    ];
    const currentHash = HashService.compute(prevHash, dataToHash);
    this.auditSheet.appendRow([
      entry.timestamp, entry.itemID, entry.action, entry.realName, entry.displayName, currentHash, prevHash
    ]);
  }
}

// --- 4. Use Case: ClaimItem ---

class ClaimItem {
  constructor(repo) {
    this.repo = repo;
  }

  execute(request) {
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(10000);
      const item = this.repo.getItemById(request.itemID);
      if (!item || item.status !== ItemStatus.AVAILABLE) {
        return { success: false, message: "Item not available" };
      }
      
      item.status = ItemStatus.LOCKED;
      this.repo.saveItem(item);
      this.repo.addAuditLog({
        timestamp: new Date(),
        itemID: item.itemID,
        action: "CLAIM_LOCKED",
        realName: request.realName,
        displayName: request.displayName
      });
      
      return { success: true, message: "Success" };
    } catch (e) {
      return { success: false, message: "System busy" };
    } finally {
      lock.releaseLock();
    }
  }
}

// --- 5. Interface: API Handlers ---

function doGet() {
  const repo = new SheetsRepository();
  const items = repo.getItems();
  const publicItems = items.map(i => ({
    itemID: i.itemID, category: i.category, title: i.title,
    description: i.description, priceHint: i.priceHint, status: i.status
  }));
  return ContentService.createTextOutput(JSON.stringify(publicItems)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const repo = new SheetsRepository();
  const useCase = new ClaimItem(repo);
  const data = JSON.parse(e.postData.contents);
  const result = useCase.execute(data);
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
