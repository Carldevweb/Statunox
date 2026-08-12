import { Component, Input, inject } from '@angular/core';
import { I18nService } from '../core/i18n.service';
import { MetricPoint, Metrics } from '../core/models';

@Component({
  selector: 'app-response-chart',
  templateUrl: './response-chart.component.html',
  styleUrl: './response-chart.component.scss',
})
export class ResponseChartComponent {
  readonly i18n = inject(I18nService);
  @Input() gradientId = 'chart-area';
  @Input() points: MetricPoint[] = [];
  @Input() period: Metrics['period'] = '24h';

  get plot(): Array<MetricPoint & { x: number; y: number }> {
    const values = this.points.filter((point) => point.averageResponseMs !== undefined);
    const max = this.maxValue;
    return values.map((point, index) => ({
      ...point,
      x: values.length === 1 ? 400 : (index * 800) / (values.length - 1),
      y: 200 - ((point.averageResponseMs ?? 0) / max) * 180,
    }));
  }

  get maxValue(): number {
    const highest = Math.max(100, ...this.points.map((point) => point.averageResponseMs ?? 0));
    return Math.ceil(highest / 100) * 100;
  }

  get axisValues(): number[] {
    return [this.maxValue, Math.round((this.maxValue * 2) / 3), Math.round(this.maxValue / 3), 0];
  }

  get linePath(): string {
    return this.plot
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`)
      .join(' ');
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
    return indexes.map((index) => this.format(this.points[index].timestamp));
  }

  private format(value: string): string {
    const date = new Date(value);
    return this.period === '24h'
      ? new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(date)
      : new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short' }).format(date);
  }
}
