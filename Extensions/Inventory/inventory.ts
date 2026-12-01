namespace gdjs {
  type InventoryItem = {
    count: number;
    maxCount: number;
    unlimited: boolean;
    equipped: boolean;
  };

  /**
   * @category Other extensions > Inventory
   * @deprecated use the extension from the extension store instead.
   */
  export class Inventory {
    _items: Record<string, InventoryItem> = {};

    constructor() {
      return this;
    }

    clear() {
      this._items = {};
    }

    has(itemName: string): boolean {
      return (
        this._items.hasOwnProperty(itemName) && this._items[itemName].count > 0
      );
    }

    count(itemName: string) {
      if (!this._items.hasOwnProperty(itemName)) {
        return 0;
      }
      return this._items[itemName].count;
    }

    maximum(itemName: string) {
      if (!this._items.hasOwnProperty(itemName)) {
        return 0;
      }
      return this._items[itemName].maxCount;
    }

    add(itemName: string) {
      if (!this._items.hasOwnProperty(itemName)) {
        this._makeItemEntry(itemName);
      }
      const item = this._items[itemName];
      if (item.unlimited || item.count < item.maxCount) {
        item.count++;
        return true;
      }
      return false;
    }

    setCount(itemName: string, count: number): boolean {
      if (!this._items.hasOwnProperty(itemName)) {
        this._makeItemEntry(itemName);
      }
      const item = this._items[itemName];
      const newCount = item.unlimited ? count : Math.min(count, item.maxCount);
      item.count = newCount;
      return item.unlimited || count <= item.maxCount;
    }

    isFull(itemName: string): boolean {
      if (!this._items.hasOwnProperty(itemName)) {
        return false;
      }
      const item = this._items[itemName];
      return !item.unlimited && item.count >= item.maxCount;
    }

    remove(itemName: string) {
      if (!this._items.hasOwnProperty(itemName)) {
        return false;
      }
      const item = this._items[itemName];
      if (item.count > 0) {
        item.count--;
        if (item.count === 0) {
          item.equipped = false;
        }
        return true;
      }
      return false;
    }

    setMaximum(itemName: string, maxCount: number): void {
      if (!this._items.hasOwnProperty(itemName)) {
        this._makeItemEntry(itemName);
      }
      this._items[itemName].maxCount = maxCount;
      this._items[itemName].unlimited = false;
    }

    setUnlimited(itemName: string, enable: boolean): void {
      if (!this._items.hasOwnProperty(itemName)) {
        this._makeItemEntry(itemName);
      }
      this._items[itemName].maxCount = 0;
      this._items[itemName].unlimited = enable;
    }

    _makeItemEntry(itemName: string) {
      this._items[itemName] = {
        count: 0,
        maxCount: 0,
        unlimited: true,
        equipped: false,
      };
    }

    equip(itemName: string, equip: boolean) {
      if (!this._items.hasOwnProperty(itemName)) {
        return false;
      }
      const item = this._items[itemName];
      if (!equip) {
        item.equipped = false;
        return true;
      } else {
        if (item.count > 0) {
          item.equipped = true;
          return true;
        }
      }
      return false;
    }

    isEquipped(itemName: string): boolean {
      if (!this._items.hasOwnProperty(itemName)) {
        return false;
      }
      return this._items[itemName].equipped;
    }

    getAllItems() {
      return this._items;
    }
  }
}
