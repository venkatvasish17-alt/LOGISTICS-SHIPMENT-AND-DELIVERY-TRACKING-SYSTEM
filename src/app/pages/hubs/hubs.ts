import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Hub,
  HubInput,
  LogisticsApiService
} from '../../services/logistics-api.service';

@Component({
  selector: 'app-hubs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './hubs.html',
  styleUrl: './hubs.css'
})
export class Hubs implements OnInit {
  hubs: Hub[] = [];
  searchText = '';
  editingId: number | null = null;
  selectedHub: Hub | null = null;
  errorMessage = '';
  successMessage = '';

  form: HubInput = this.emptyForm();

  constructor(private readonly api: LogisticsApiService) {}

  ngOnInit(): void {
    this.loadHubs();
  }

  get filteredHubs(): Hub[] {
    const query = this.searchText.trim().toLowerCase();
    if (!query) {
      return this.hubs;
    }

    return this.hubs.filter((hub) =>
      `${hub.hubCode} ${hub.hubName} ${hub.city}`
        .toLowerCase()
        .includes(query)
    );
  }

  loadHubs(): void {
    this.api.getHubs().subscribe({
      next: (data) => {
        this.hubs = data;
        this.errorMessage = '';
      },
      error: () => {
        this.errorMessage = 'Could not load hubs from the API.';
      }
    });
  }

  saveHub(): void {
    this.errorMessage = '';
    this.successMessage = '';

    const input: HubInput = {
      ...this.form,
      hubCode: this.form.hubCode.trim(),
      hubName: this.form.hubName.trim(),
      city: this.form.city.trim(),
      address: this.form.address.trim(),
      contactNumber: this.form.contactNumber.trim()
    };

    if (
      !input.hubCode ||
      !input.hubName ||
      !input.city ||
      !input.address ||
      !input.contactNumber
    ) {
      this.errorMessage = 'Complete all required hub fields.';
      return;
    }

    const request = this.editingId
      ? this.api.updateHub(this.editingId, input)
      : this.api.createHub(input);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId ? 'Hub updated.' : 'Hub added.';
        this.cancelEdit();
        this.loadHubs();
      },
      error: () => {
        this.errorMessage =
          'Could not save the hub. Check the values and try again.';
      }
    });
  }

  editHub(hub: Hub): void {
    this.editingId = hub.hubId;
    this.selectedHub = null;
    this.form = {
      hubCode: hub.hubCode,
      hubName: hub.hubName,
      city: hub.city,
      address: hub.address,
      contactNumber: hub.contactNumber
    };
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  showDetails(hub: Hub): void {
    this.selectedHub = this.selectedHub?.hubId === hub.hubId ? null : hub;
  }

  deleteHub(hub: Hub): void {
    if (!window.confirm(`Delete hub "${hub.hubName}"?`)) {
      return;
    }

    this.api.deleteHub(hub.hubId).subscribe({
      next: () => {
        this.successMessage = 'Hub deleted.';
        this.loadHubs();
      },
      error: () => {
        this.errorMessage =
          'Could not delete this hub. It may be referenced by shipments or events.';
      }
    });
  }

  private emptyForm(): HubInput {
    return {
      hubCode: '',
      hubName: '',
      city: '',
      address: '',
      contactNumber: ''
    };
  }
}