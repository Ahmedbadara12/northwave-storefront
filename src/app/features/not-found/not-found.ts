import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="container page">
      <div class="empty-state">
        <p class="eyebrow">404</p>
        <h3>This page does not exist</h3>
        <p>The link may be old, or the page may have moved. The shop is still where you left it.</p>
        <a class="btn btn--primary btn--sm" routerLink="/">Back to the shop</a>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
