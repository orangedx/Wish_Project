/**
 * 雜湊服務 - 負責生成不可篡改的稽核雜湊
 */
export class HashService {
  /**
   * 計算新資料行的 Hash，並連結到上一行
   */
  public static compute(prevHash: string, data: any[]): string {
    const dataString = prevHash + data.join("|");
    const digest = Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      dataString,
      Utilities.Charset.UTF_8
    );
    
    // Helper: Convert byte array to hex string
    return digest
      .map(b => (b < 0 ? b + 256 : b).toString(16).padStart(2, '0'))
      .join('');
  }
}
