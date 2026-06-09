import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { environment } from '../../../environments/environment';

const FAIXA_COR: Record<string, string> = {
  EXCELENTE: '#1B5E20', BOM: '#388E3C', REGULAR: '#F9A825',
  RUIM: '#E65100', MUITO_RUIM: '#B71C1C',
};

@Component({
  selector: 'cv-historico',
  standalone: true,
  imports: [CommonModule, DatePipe, ReactiveFormsModule, MatTableModule,
            MatPaginatorModule, MatSortModule, MatFormFieldModule, MatInputModule,
            MatSelectModule, MatButtonModule, MatChipsModule, MatProgressBarModule, MatIconModule],
  template: `
    <div class="historico-page">
      <div class="page-header">
        <h2>Histórico de Consultas</h2>
        <button mat-stroked-button (click)="filtroAberto = !filtroAberto">
          <mat-icon>filter_list</mat-icon> Filtros
        </button>
      </div>

      <div class="filtro-panel" *ngIf="filtroAberto">
        <form [formGroup]="filterForm" class="filtros-row">
          <mat-form-field appearance="outline">
            <mat-label>Tipo</mat-label>
            <mat-select formControlName="tipoDocumento">
              <mat-option value="">Todos</mat-option>
              <mat-option value="CPF">CPF</mat-option>
              <mat-option value="CNPJ">CNPJ</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Faixa</mat-label>
            <mat-select formControlName="faixa">
              <mat-option value="">Todas</mat-option>
              <mat-option value="EXCELENTE">Excelente</mat-option>
              <mat-option value="BOM">Bom</mat-option>
              <mat-option value="REGULAR">Regular</mat-option>
              <mat-option value="RUIM">Ruim</mat-option>
              <mat-option value="MUITO_RUIM">Muito Ruim</mat-option>
            </mat-select>
          </mat-form-field>
          <div class="filtros-actions">
            <button mat-button type="button" (click)="limpar()">Limpar</button>
            <button mat-raised-button color="primary" type="button" (click)="load()">Aplicar</button>
          </div>
        </form>
      </div>

      <mat-progress-bar *ngIf="loading" mode="indeterminate"></mat-progress-bar>

      <div class="table-wrap">
        <table mat-table [dataSource]="rows" matSort (matSortChange)="onSort($event)">
          <ng-container matColumnDef="dataConsulta">
            <th mat-header-cell *matHeaderCellDef mat-sort-header="createdAt">Data</th>
            <td mat-cell *matCellDef="let r">{{ r.dataConsulta | date:'dd/MM/yy HH:mm' }}</td>
          </ng-container>
          <ng-container matColumnDef="documentoMask">
            <th mat-header-cell *matHeaderCellDef>Documento</th>
            <td mat-cell *matCellDef="let r">{{ r.documentoMask }}</td>
          </ng-container>
          <ng-container matColumnDef="tipoDocumento">
            <th mat-header-cell *matHeaderCellDef>Tipo</th>
            <td mat-cell *matCellDef="let r">{{ r.tipoDocumento }}</td>
          </ng-container>
          <ng-container matColumnDef="score">
            <th mat-header-cell *matHeaderCellDef mat-sort-header="score">Score</th>
            <td mat-cell *matCellDef="let r"><strong>{{ r.score }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="faixa">
            <th mat-header-cell *matHeaderCellDef>Faixa</th>
            <td mat-cell *matCellDef="let r">
              <span class="faixa-chip" [style.background]="faixaCor(r.faixa)">{{ r.faixa }}</span>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let r; columns: cols;"></tr>
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell no-data" [attr.colspan]="cols.length">Nenhum resultado encontrado.</td>
          </tr>
        </table>

        <mat-paginator [length]="total" [pageSize]="20" [pageSizeOptions]="[10,20,50]"
                       (page)="onPage($event)" showFirstLastButtons></mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .historico-page  { padding: 1.5rem; max-width: 1100px; margin: 0 auto; }
    .page-header     { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .page-header h2  { margin: 0; }
    .filtro-panel    { background: #f5f5f5; border-radius: 12px; padding: 1rem; margin-bottom: 1rem; }
    .filtros-row     { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
    .filtros-actions { display: flex; gap: 8px; align-items: center; }
    .table-wrap      { background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.08); }
    table            { width: 100%; }
    .faixa-chip      { color: #fff; padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; }
    .no-data         { text-align: center; padding: 2rem; color: #9E9E9E; }
  `]
})
export class HistoricoComponent implements OnInit {
  private http = inject(HttpClient);
  private fb   = inject(FormBuilder);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  cols    = ['dataConsulta', 'documentoMask', 'tipoDocumento', 'score', 'faixa'];
  rows: any[]  = [];
  total   = 0;
  loading = false;
  filtroAberto = false;
  sortParam = 'createdAt,desc';
  pageIndex = 0;

  filterForm = this.fb.group({ tipoDocumento: [''], faixa: [''] });

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    const f  = this.filterForm.value;
    let params = new HttpParams()
      .set('page', this.pageIndex)
      .set('size', 20)
      .set('sort', this.sortParam);
    if (f.tipoDocumento) params = params.set('tipoDocumento', f.tipoDocumento);
    if (f.faixa)         params = params.set('faixa', f.faixa);

    this.http.get<any>(`${environment.apiUrl}/credito/historico`, { params }).subscribe({
      next: (res) => {
        this.rows  = res.content ?? [];
        this.total = res.pageable?.totalElements ?? 0;
        this.loading = false;
      },
      error: (err) => {
        console.error('[Histórico] Erro ao carregar:', err.status, err.message);
        this.rows    = [];
        this.total   = 0;
        this.loading = false;
      }
    });
  }

  onSort(event: any) {
    this.sortParam = event.active ? `${event.active},${event.direction || 'desc'}` : 'createdAt,desc';
    this.pageIndex = 0;
    this.load();
  }

  onPage(event: any) {
    this.pageIndex = event.pageIndex;
    this.load();
  }

  limpar() {
    this.filterForm.reset({ tipoDocumento: '', faixa: '' });
    this.pageIndex = 0;
    this.load();
  }

  faixaCor(faixa: string) { return FAIXA_COR[faixa] || '#9E9E9E'; }
}
