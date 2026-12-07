import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Driver,
  DriverInput,
  LogisticsApiService
} from '../../services/logistics-api.service';

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './drivers.html',
  styleUrl: './drivers.css'
})
export class Drivers implements OnInit {
  drivers: Driver[] = [];
  searchText = '';
  editingId: number | null = null;
  errorMessage = '';
  successMessage = '';

  form: DriverInput = this.emptyForm();

  constructor(private readonly api: LogisticsApiService) {}

  ngOnInit(): void {
    this.loadDrivers();
  }

  get filteredDrivers(): Driver[] {
    const query = this.searchText.trim().toLowerCase();
    if (!query) {
      return this.drivers;
    }

    return this.drivers.filter((driver) =>
      `${driver.driverCode} ${driver.fullName} ${driver.licenceNumber}`
        .toLowerCase()
        .includes(query)
    );
  }

  loadDrivers(): void {
    this.api.getDrivers().subscribe({
      next: (data) => {
        this.drivers = data;
        this.errorMessage = '';
      },
      error: () => {
        this.errorMessage = 'Could not load drivers from the API.';
      }
    });
  }

  saveDriver(): void {
    this.errorMessage = '';
    this.successMessage = '';

    const input: DriverInput = {
      ...this.form,
      driverCode: this.form.driverCode.trim(),
      fullName: this.form.fullName.trim(),
      phone: this.form.phone.trim(),
      licenceNumber: this.form.licenceNumber.trim()
    };

    if (
      !input.driverCode ||
      !input.fullName ||
      !input.phone ||
      !input.licenceNumber
    ) {
      this.errorMessage = 'Complete all required driver fields.';
      return;
    }

    const request = this.editingId
      ? this.api.updateDriver(this.editingId, input)
      : this.api.createDriver(input);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId ? 'Driver updated.' : 'Driver added.';
        this.cancelEdit();
        this.loadDrivers();
      },
      error: () => {
        this.errorMessage =
          'Could not save the driver. Check the values and try again.';
      }
    });
  }

  editDriver(driver: Driver): void {
    this.editingId = driver.driverId;
    this.form = {
      driverCode: driver.driverCode,
      fullName: driver.fullName,
      phone: driver.phone,
      licenceNumber: driver.licenceNumber,
      availabilityStatus: driver.availabilityStatus
    };
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  deleteDriver(driver: Driver): void {
    if (!window.confirm(`Delete driver "${driver.fullName}"?`)) {
      return;
    }

    this.api.deleteDriver(driver.driverId).subscribe({
      next: () => {
        this.successMessage = 'Driver deleted.';
        this.loadDrivers();
      },
      error: () => {
        this.errorMessage =
          'Could not delete this driver. It may be assigned to shipments.';
      }
    });
  }

  private emptyForm(): DriverInput {
    return {
      driverCode: '',
      fullName: '',
      phone: '',
      licenceNumber: '',
      availabilityStatus: 'AVAILABLE'
    };
  }
}