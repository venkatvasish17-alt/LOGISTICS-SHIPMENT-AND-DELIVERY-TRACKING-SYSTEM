import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  DashboardSummary,
  LogisticsApiService,
  ShipmentRow
} from '../../services/logistics-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  today = new Date();
  summary: DashboardSummary | null = null;
  overdueShipments: ShipmentRow[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private readonly api: LogisticsApiService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.api.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage =
          'Could not load dashboard data. Check that the Spring Boot API is running.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });

    this.api.getOverdueShipments().subscribe({
      next: (data) => {
        this.overdueShipments = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage =
          'Could not load dashboard data. Check that the Spring Boot API is running.';
        this.cdr.markForCheck();
      }
    });
  }

  getStatusCount(status: string): number {
    return this.summary?.statusCounts[status] ?? 0;
  }
}