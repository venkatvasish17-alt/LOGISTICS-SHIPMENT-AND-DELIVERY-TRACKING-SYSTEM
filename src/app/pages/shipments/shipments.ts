import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Customer,
  Driver,
  Hub,
  LogisticsApiService,
  ShipmentInput,
  ShipmentRecord,
  TrackingEvent,
  TrackingEventInput
} from '../../services/logistics-api.service';

interface ShipmentForm {
  trackingNumber: string;
  customerId: number | null;
  driverId: number | null;
  originHubId: number | null;
  destinationAddress: string;
  destinationCity: string;
  expectedDeliveryDate: string;
  weight: number | null;
  
}

@Component({
  selector: 'app-shipments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './shipments.html',
  styleUrl: './shipments.css'
})
export class Shipments implements OnInit {
  shipments: ShipmentRecord[] = [];
  customers: Customer[] = [];
  drivers: Driver[] = [];
  hubs: Hub[] = [];

  searchText = '';
  dateFrom = '';
  dateTo = '';
  statusFilter = '';
  editingId: number | null = null;
  editingEventId: number | null = null;
  selectedShipment: ShipmentRecord | null = null;
  timeline: TrackingEvent[] = [];

  errorMessage = '';
  successMessage = '';

  form: ShipmentForm = this.emptyForm();

  eventForm = {
    eventDateTime: new Date().toISOString().slice(0, 16),
    eventStatus: 'PICKED_UP',
    hubId: null as number | null,
    remarks: '',
    updatedBy: 'Dispatch'
  };

  constructor(private readonly api: LogisticsApiService) {}

  ngOnInit(): void {
    this.loadShipments();
    this.api.getCustomers().subscribe({ next: (data) => this.customers = data });
    this.api.getDrivers().subscribe({ next: (data) => this.drivers = data });
    this.api.getHubs().subscribe({ next: (data) => this.hubs = data });
  }

  get filteredShipments(): ShipmentRecord[] {
    const query = this.searchText.trim().toLowerCase();

    return this.shipments.filter((shipment) => {
      const matchesText =
        !query ||
        `${shipment.trackingNumber} ${shipment.destinationCity} ${shipment.customer?.name ?? ''}`
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        !this.statusFilter || shipment.shipmentStatus === this.statusFilter;
      const date = shipment.expectedDeliveryDate;
      const matchesDate =
        (!this.dateFrom || date >= this.dateFrom) &&
        (!this.dateTo || date <= this.dateTo);
      return matchesText && matchesStatus && matchesDate;
    });
  }

  loadShipments(): void {
    this.api.getShipments().subscribe({
      next: (data) => {
        this.shipments = data;
        this.errorMessage = '';
      },
      error: () => {
        this.errorMessage = 'Could not load shipments from the API.';
      }
    });
  }

  saveShipment(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      this.form.customerId === null ||
      this.form.originHubId === null ||
      !this.form.trackingNumber.trim() ||
      !this.form.destinationAddress.trim() ||
      !this.form.destinationCity.trim() ||
      !this.form.expectedDeliveryDate ||
      this.form.weight === null
    ) {
      this.errorMessage = 'Complete all required shipment fields.';
      return;
    }

    const input: ShipmentInput = {
      trackingNumber: this.form.trackingNumber.trim(),
      customer: { customerId: this.form.customerId },
      driver: this.form.driverId === null
        ? null
        : { driverId: this.form.driverId },
      originHub: { hubId: this.form.originHubId },
      destinationAddress: this.form.destinationAddress.trim(),
      destinationCity: this.form.destinationCity.trim(),
      expectedDeliveryDate: this.form.expectedDeliveryDate,
      weight: Number(this.form.weight)
    };

    const request = this.editingId
      ? this.api.updateShipment(this.editingId, input)
      : this.api.createShipment(input);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Shipment updated.'
          : 'Shipment registered.';
        this.cancelEdit();
        this.loadShipments();
      },
      error: () => {
        this.errorMessage =
          'Could not save the shipment. Check the tracking number, dates, and selected records.';
      }
    });
  }

  editShipment(shipment: ShipmentRecord): void {
    this.editingId = shipment.shipmentId;
    this.selectedShipment = null;
    this.form = {
      trackingNumber: shipment.trackingNumber,
      customerId: shipment.customer.customerId,
      driverId: shipment.driver?.driverId ?? null,
      originHubId: shipment.originHub.hubId,
      destinationAddress: shipment.destinationAddress,
      destinationCity: shipment.destinationCity,
      expectedDeliveryDate: shipment.expectedDeliveryDate,
      weight: shipment.weight
    };
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  deleteShipment(shipment: ShipmentRecord): void {
    if (!window.confirm(`Delete shipment "${shipment.trackingNumber}"?`)) {
      return;
    }

    this.api.deleteShipment(shipment.shipmentId).subscribe({
      next: () => {
        this.successMessage = 'Shipment deleted.';
        this.loadShipments();
      },
      error: () => {
        this.errorMessage =
          'This shipment could not be deleted. Shipments with tracking history must be kept.';
      }
    });
  }

  openTimeline(shipment: ShipmentRecord): void {
    this.selectedShipment = shipment;
    this.timeline = [];

    this.api.getShipmentTimeline(shipment.trackingNumber).subscribe({
      next: (data) => this.timeline = data,
      error: () => {
        this.errorMessage = 'Could not load this shipment timeline.';
      }
    });
  }

  saveEvent(): void {
    if (this.editingEventId !== null && !this.eventForm.remarks.trim()) {
  this.errorMessage = 'Enter a correction remark before saving.';
  return;
}

    const shipment = this.selectedShipment;
    if (!shipment) {
      this.errorMessage = 'Select a shipment first.';
      return;
    }

    const input: TrackingEventInput = {
      shipment: { shipmentId: shipment.shipmentId },
      eventDateTime: this.eventForm.eventDateTime,
      eventStatus: this.eventForm.eventStatus,
      hub: this.eventForm.hubId === null
        ? null
        : { hubId: this.eventForm.hubId },
      remarks: this.eventForm.remarks.trim(),
      updatedBy: this.eventForm.updatedBy.trim() || 'Dispatch'
    };

    const request = this.editingEventId !== null
  ? this.api.correctTrackingEvent(this.editingEventId, input)
  : this.api.createTrackingEvent(input);

request.subscribe({
  next: () => {
    this.successMessage = this.editingEventId !== null
      ? 'Tracking event corrected.'
      : 'Tracking event recorded.';
    this.editingEventId = null;
    this.openTimeline(shipment);
    this.loadShipments();
    this.eventForm.remarks = '';
  },
  error: () => {
    this.errorMessage = 'Could not save the tracking event.';
  }
});
  }

  editEvent(event: TrackingEvent): void {
  this.editingEventId = event.eventId;
  this.eventForm = {
    eventDateTime: event.eventDateTime.slice(0, 16),
    eventStatus: event.eventStatus,
    hubId: event.hub?.hubId ?? null,
    remarks: event.remarks ?? '',
    updatedBy: event.updatedBy
  };
}

cancelEventEdit(): void {
  this.editingEventId = null;
  this.eventForm = {
    eventDateTime: new Date().toISOString().slice(0, 16),
    eventStatus: 'PICKED_UP',
    hubId: null,
    remarks: '',
    updatedBy: 'Dispatch'
  };
}

  private emptyForm(): ShipmentForm {
    return {
      trackingNumber: '',
      customerId: null,
      driverId: null,
      originHubId: null,
      destinationAddress: '',
      destinationCity: '',
      expectedDeliveryDate: '',
      weight: null
    };
  }
}