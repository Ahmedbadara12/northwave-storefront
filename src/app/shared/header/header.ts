import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { CatalogStore } from '../../core/services/catalog.store';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private readonly router = inject(Router);
  protected readonly cart = inject(CartService);
  protected readonly catalog = inject(CatalogStore);

  protected onQuery(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.catalog.setQuery(value);
    if (this.currentPath() !== '/') {
      void this.router.navigate(['/']);
    }
  }

  protected clearQuery(): void {
    this.catalog.clear();
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.currentPath() !== '/') {
      void this.router.navigate(['/']);
    }
  }

  private currentPath(): string {
    return this.router.url.split('?')[0].split('#')[0];
  }
}
