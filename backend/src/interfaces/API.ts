import { SheetsRepository } from "../infrastructure/SheetsRepository";
import { ClaimItem, ClaimRequest } from "../use-cases/ClaimItem";

/**
 * GET Handler - 回傳物品清單 (經 Data Masking)
 */
function doGet() {
  const repo = new SheetsRepository();
  const items = repo.getItems();
  
  // Data Masking Gate: 確保只有必要欄位傳出
  const publicItems = items.map(item => ({
    itemID: item.itemID,
    category: item.category,
    title: item.title,
    description: item.description,
    priceHint: item.priceHint,
    status: item.status
  }));
  
  return ContentService.createTextOutput(JSON.stringify(publicItems))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * POST Handler - 處理認領請求
 */
function doPost(e: any) {
  const repo = new SheetsRepository();
  const claimUseCase = new ClaimItem(repo);
  
  try {
    const requestData = JSON.parse(e.postData.contents) as ClaimRequest;
    const result = claimUseCase.execute(requestData);
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: "Invalid Request" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
