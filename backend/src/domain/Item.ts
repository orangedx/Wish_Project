export enum ItemStatus {
  AVAILABLE = "AVAILABLE",
  LOCKED = "LOCKED",
  CLAIMED = "CLAIMED",
  CANCELLED = "CANCELLED"
}

export interface IItem {
  itemID: string;
  category: string;
  title: string;
  description: string;
  priceHint: string;
  status: ItemStatus;
  lastUpdated: Date;
}

export class Item implements IItem {
  constructor(
    public itemID: string,
    public category: string,
    public title: string,
    public description: string,
    public priceHint: string,
    public status: ItemStatus = ItemStatus.AVAILABLE,
    public lastUpdated: Date = new Date()
  ) {}

  public canBeClaimed(): boolean {
    return this.status === ItemStatus.AVAILABLE;
  }
}
