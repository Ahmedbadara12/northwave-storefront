import { Injectable, signal } from '@angular/core';

/** Shared search term so the header search and the catalog stay in sync. */
@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private readonly queryState = signal('');

  readonly query = this.queryState.asReadonly();

  setQuery(value: string): void {
    this.queryState.set(value);
  }

  clear(): void {
    this.queryState.set('');
  }
}
