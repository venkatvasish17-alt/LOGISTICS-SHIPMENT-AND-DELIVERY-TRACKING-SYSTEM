import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Customer,
  CustomerInput,
  LogisticsApiService
} from '../../services/logistics-api.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './customers.html',
  styleUrl: './customers.css'
})
export class Customers implements OnInit {
  customers: Customer[] = [];
  searchText = '';
  editingId: number | null = null;
  selectedCustomer: Customer | null = null;
  errorMessage = '';
  successMessage = '';

  form: CustomerInput = this.emptyForm();

  constructor(private readonly api: LogisticsApiService) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  get filteredCustomers(): Customer[] {
    const query = this.searchText.trim().toLowerCase();
    if (!query) {
      return this.customers;
    }

    return this.customers.filter((customer) =>
      `${customer.customerCode} ${customer.name} ${customer.phone}`
        .toLowerCase()
        .includes(query)
    );
  }

  loadCustomers(): void {
    this.api.getCustomers().subscribe({
      next: (data) => {
        this.customers = data;
        this.errorMessage = '';
      },
      error: () => {
        this.errorMessage = 'Could not load customers from the API.';
      }
    });
  }

  saveCustomer(): void {
    this.errorMessage = '';
    this.successMessage = '';

    const input: CustomerInput = {
      ...this.form,
      customerCode: this.form.customerCode.trim(),
      name: this.form.name.trim(),
      phone: this.form.phone.trim(),
      email: this.form.email?.trim() || null
    };

    if (!input.customerCode || !input.name || !input.phone) {
      this.errorMessage = 'Enter a customer code, name, and phone number.';
      return;
    }

    const request = this.editingId
      ? this.api.updateCustomer(this.editingId, input)
      : this.api.createCustomer(input);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Customer updated.'
          : 'Customer added.';
        this.cancelEdit();
        this.loadCustomers();
      },
      error: () => {
        this.errorMessage =
          'Could not save the customer. Check the values and try again.';
      }
    });
  }

  editCustomer(customer: Customer): void {
    this.editingId = customer.customerId;
    this.selectedCustomer = null;
    this.form = {
      customerCode: customer.customerCode,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      customerType: customer.customerType
    };
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = this.emptyForm();
  }

  showDetails(customer: Customer): void {
    this.selectedCustomer =
      this.selectedCustomer?.customerId === customer.customerId ? null : customer;
  }

  deleteCustomer(customer: Customer): void {
    if (!window.confirm(`Delete customer "${customer.name}"?`)) {
      return;
    }

    this.api.deleteCustomer(customer.customerId).subscribe({
      next: () => {
        this.successMessage = 'Customer deleted.';
        this.loadCustomers();
      },
      error: () => {
        this.errorMessage =
          'Could not delete this customer. It may be linked to shipments.';
      }
    });
  }

  private emptyForm(): CustomerInput {
    return {
      customerCode: '',
      name: '',
      phone: '',
      email: null,
      customerType: 'BUSINESS'
    };
  }
}