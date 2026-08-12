import { Component, Input, inject } from '@angular/core';
import { I18nService } from '../core/i18n.service';
import { MetricPoint, Metrics } from '../core/models';

@Component({
  selector: 'app-response-chart',
  template: `
    <div class="chart" role="img" [attr.aria-label]="points.length ? i18n.translate('responseEvolution') : i18n.translate('noChartData')">
      @if (plot.length > 0) {
        <div class="axis">
          @for (value of axisValues; track value) { <span>{{ value }}</span> }
        </div>
        <svg viewBox="0 0 800 220" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient [attr.id]="gradientId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#6E8BFF" stop-opacity=".34"/>
              <stop offset="1" stop-color="#6E8BFF" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <g class="grid">
            <line x1="0" y1="20" x2="800" y2="20"/>
            <line x1="0" y1="80" x2="800" y2="80"/>
            <line x1="0" y1="140" x2="800" y2="140"/>
            <line x1="0" y1="200" x2="800" y2="200"/>
          </g>
          <path class="area" [attr.fill]="'url(#' + gradientId + ')'" [attr.d]="areaPath"/>
          <path class="line" [attr.d]="linePath"/>
          @for (point of plot; track point.timestamp) {
            @if (point.availability < 100) {
              <circle class="failure" [attr.cx]="point.x" [attr.cy]="point.y" r="5"/>
            }
          }
          <circle class="last" [attr.cx]="lastPoint.x" [attr.cy]="lastPoint.y" r="5"/>
          <circle class="halo" [attr.cx]="lastPoint.x" [attr.cy]="lastPoint.y" r="11"/>
        </svg>
        <div class="labels">
          @for (label of labels; track label) { <span>{{ label }}</span> }
        </div>
      } @else {
        <div class="empty">{{ i18n.translate('noChartData') }}</div>
      }
    </div>
  `,
  styles: [`
    .chart { position:relative; height:230px; padding:8px 4px 20px 42px; }
    svg { width:100%; height:190px; overflow:visible; }
    .grid line { stroke:var(--border); stroke-width:1; stroke-dasharray:4 7; opacity:.65; }
    .line { fill:none; stroke:var(--primary); stroke-width:4; stroke-linejoin:round; stroke-linecap:round; filter:drop-shadow(0 0 7px rgba(110,139,255,.35)); }
    circle.last { fill:var(--primary); }.halo { fill:rgba(110,139,255,.15); }.failure { fill:var(--danger); stroke:var(--surface); stroke-width:2; }
    .axis { position:absolute; inset:8px auto 31px 0; display:flex; flex-direction:column; justify-content:space-between; color:var(--muted); font-size:9px; }
    .labels { display:flex; justify-content:space-between; color:var(--muted); font-size:9px; }
    .empty { height:205px; display:grid; place-items:center; color:var(--muted); font-size:11px; text-align:center; }
  `]
})
export class ResponseChartComponent {
  readonly i18n = inject(I18nService);
  @Input() gradientId = 'chart-area';
  @Input() points: MetricPoint[] = [];
  @Input() period: Metrics['period'] = '24h';

  get plot(): Array<MetricPoint & { x: number; y: number }> {
    const values = this.points.filter(point => point.averageResponseMs !== undefined);
    const max = this.maxValue;
    return values.map((point, index) => ({
      ...point,
      x: values.length === 1 ? 400 : index * 800 / (values.length - 1),
      y: 200 - ((point.averageResponseMs ?? 0) / max) * 180
    }));
  }

  get maxValue(): number {
    const highest = Math.max(100, ...this.points.map(point => point.averageResponseMs ?? 0));
    return Math.ceil(highest / 100) * 100;
  }

  get axisValues(): number[] {
    return [this.maxValue, Math.round(this.maxValue * 2 / 3), Math.round(this.maxValue / 3), 0];
  }

  get linePath(): string {
    return this.plot.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`).join(' ');
  }

  get areaPath(): string {
    if (!this.plot.length) return '';
    return `${this.linePath} L800 220 L0 220 Z`;
  }

  get lastPoint(): { x: number; y: number } {
    return this.plot.at(-1) ?? { x: 0, y: 200 };
  }

  get labels(): string[] {
    if (!this.points.length) return [];
    const indexes = [0, Math.floor((this.points.length - 1) / 2), this.points.length - 1];
    return indexes.map(index => this.format(this.points[index].timestamp));
  }

  private format(value: string): string {
    const date = new Date(value);
    return this.period === '24h'
      ? new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(date)
      : new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short' }).format(date);
  }
}
