import { Component, Input, OnChanges, AfterViewInit, ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'cv-score-gauge',
  standalone: true,
  template: `
    <div class="gauge-wrapper">
      <canvas #gaugeCanvas width="220" height="120"
              [attr.aria-label]="'Score de crédito: ' + score + ' pontos, faixa ' + faixa"
              role="img"></canvas>
      <div class="gauge-score">
        <span class="gauge-value">{{ currentValue }}</span>
        <span class="gauge-label">pts</span>
      </div>
    </div>
  `,
  styles: [`
    .gauge-wrapper { position: relative; display: inline-block; }
    .gauge-score   { position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%);
                     text-align: center; }
    .gauge-value   { font-size: 2rem; font-weight: 700; color: #212121; }
    .gauge-label   { font-size: 0.9rem; color: #757575; margin-left: 2px; }
  `]
})
export class ScoreGaugeComponent implements AfterViewInit, OnChanges {
  @Input() score = 0;
  @Input() faixa = '';
  @ViewChild('gaugeCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  currentValue = 0;
  private animFrame = 0;

  ngAfterViewInit() { this.animate(); }
  ngOnChanges()     { if (this.canvasRef) this.animate(); }

  private animate() {
    cancelAnimationFrame(this.animFrame);
    this.currentValue = 0;
    const target = this.score;
    const step = () => {
      this.currentValue = Math.min(this.currentValue + Math.ceil(target / 40), target);
      this.draw(this.currentValue);
      if (this.currentValue < target) this.animFrame = requestAnimationFrame(step);
    };
    step();
  }

  private draw(value: number) {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H - 10;
    const r = 90;
    ctx.clearRect(0, 0, W, H);

    // Fundo do arco
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#e0e0e0';
    ctx.stroke();

    // Arco de valor
    const pct  = Math.max(0, Math.min((value - 300) / 600, 1));
    const hue  = pct * 120; // 0=vermelho 120=verde
    const end  = Math.PI + pct * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, end);
    ctx.strokeStyle = `hsl(${hue}, 80%, 42%)`;
    ctx.stroke();

    // Ponto indicador
    const angle = Math.PI + pct * Math.PI;
    const px = cx + r * Math.cos(angle);
    const py = cy + r * Math.sin(angle);
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, 2 * Math.PI);
    ctx.fillStyle = `hsl(${hue}, 80%, 42%)`;
    ctx.fill();
  }
}
