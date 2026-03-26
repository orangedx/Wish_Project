/**
 * 寶寶許願池 - 數據庫初始腳本 (Setup.gs)
 *
 * 功能：自動建立必要的 Sheet、設定 Header 並加上防護。
 * 使用方式：將此腳本貼入 Google Apps Script 編輯器並執行 setupSheets()。
 */

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. 設定 Wishlist Sheet
  let wishlist = ss.getSheetByName("Wishlist");
  if (!wishlist) {
    wishlist = ss.insertSheet("Wishlist");
  }
  wishlist.clear();
  const wishHeaders = ["itemID", "category", "title", "description", "priceHint", "status", "lastUpdated"];
  wishlist.getRange(1, 1, 1, wishHeaders.length).setValues([wishHeaders]).setFontWeight("bold").setBackground("#f3f3f3");
  wishlist.setFrozenRows(1);
  
  // 填充一些初始種子數據 (Seed Data)
  const seedData = [
    ["A01", "大型用品", "嬰兒推車", "希望是穩定性高的款式", "15000-20000", "AVAILABLE", new Date()],
    ["A02", "電器類", "溫奶器", "支援快速溫奶功能", "2000-3000", "AVAILABLE", new Date()],
    ["A03", "耗材類", "嬰兒包巾", "純棉材質佳", "500-1000", "AVAILABLE", new Date()]
  ];
  wishlist.getRange(2, 1, seedData.length, seedData[0].length).setValues(seedData);

  // 2. 設定 AuditLog Sheet (ISO 27001 精神：不可篡改的稽核記錄)
  let auditLog = ss.getSheetByName("AuditLog");
  if (!auditLog) {
    auditLog = ss.insertSheet("AuditLog");
  }
  auditLog.clear();
  const auditHeaders = ["timestamp", "itemID", "action", "realName", "displayName", "hash", "prevHash"];
  auditLog.getRange(1, 1, 1, auditHeaders.length).setValues([auditHeaders]).setFontWeight("bold").setBackground("#e6b8af");
  auditLog.setFrozenRows(1);
  
  // 寫入初始 Hash (Genesis Block 概念)
  const genesisDate = new Date();
  const genesisHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "GENESIS_" + genesisDate.getTime());
  const hexHash = genesisHash.map(b => (b < 0 ? b + 256 : b).toString(16).padStart(2, '0')).join('');
  
  auditLog.getRange(2, 1, 1, 7).setValues([[
    genesisDate, "SYSTEM", "GENESIS", "SYSTEM", "SYSTEM", hexHash, "0000000000000000000000000000000000000000"
  ]]);

  console.log("✅ 數據庫結構初始化完成！");
}
