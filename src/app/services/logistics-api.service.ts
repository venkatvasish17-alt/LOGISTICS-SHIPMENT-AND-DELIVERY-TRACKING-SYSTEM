import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Customer {
  customerId: number;
  customerCode: string;
  name: string;
  phone: string;
  email: string | null;
  customerType: string;
}

export type CustomerInput = Omit<Customer, 'customerId'>;

export interface Driver {
  driverId: number;
  driverCode: string;
  fullName: string;
  phone: string;
  licenceNumber: string;
  availabilityStatus: string;
}

export type DriverInput = Omit<Driver, 'driverId'>;

export interface Hub {
  hubId: number;
  hubCode: string;
  hubName: string;
  city: string;
  address: string;
  contactNumber: string;
}

export type HubInput = Omit<Hub, 'hubId'>;

export interface ShipmentRow {
  shipmentId: number;
  trackingNumber: string;
  shipmentStatus: string;
  expectedDeliveryDate: string;
  destinationCity: string;
  customer?: Customer;
}

export interface ShipmentRecord extends ShipmentRow {
  customer: Customer;
  driver: Driver | null;
  originHub: Hub;
  destinationAddress: string;
  createdDate: string;
  weight: number;
}

export interface ShipmentInput {
  trackingNumber: string;
  customer: { customerId: number };
  driver?: { driverId: number } | null;
  originHub: { hubId: number };
  destinationAddress: string;
  destinationCity: string;
  expectedDeliveryDate: string;
  weight: number;
}

export interface TrackingEvent {
  eventId: number;
  eventDateTime: string;
  eventStatus: string;
  remarks: string | null;
  updatedBy: string;
  hub?: Hub | null;
}

export interface TrackingEventInput {
  shipment: { shipmentId: number };
  eventDateTime: string;
  eventStatus: string;
  hub?: { hubId: number } | null;
  remarks?: string;
  updatedBy: string;
}

export interface DashboardSummary {
  totalShipments: number;
  statusCounts: Record<string, number>;
  overdueCount: number;
  deliveredCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class LogisticsApiService {
  private readonly apiUrl = 'http://localhost:8092/api';

  constructor(private readonly http: HttpClient) {}

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.apiUrl}/dashboard/summary`);
  }

  getOverdueShipments(): Observable<ShipmentRow[]> {
    return this.http.get<ShipmentRow[]>(`${this.apiUrl}/dashboard/overdue`);
  }

  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.apiUrl}/customers`);
  }

  getCustomer(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.apiUrl}/customers/${id}`);
  }

  createCustomer(input: CustomerInput): Observable<Customer> {
    return this.http.post<Customer>(`${this.apiUrl}/customers`, input);
  }

  updateCustomer(id: number, input: CustomerInput): Observable<Customer> {
    return this.http.put<Customer>(`${this.apiUrl}/customers/${id}`, input);
  }

  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/customers/${id}`);
  }

  getDrivers(): Observable<Driver[]> {
    return this.http.get<Driver[]>(`${this.apiUrl}/drivers`);
  }

  createDriver(input: DriverInput): Observable<Driver> {
    return this.http.post<Driver>(`${this.apiUrl}/drivers`, input);
  }

  updateDriver(id: number, input: DriverInput): Observable<Driver> {
    return this.http.put<Driver>(`${this.apiUrl}/drivers/${id}`, input);
  }

  deleteDriver(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/drivers/${id}`);
  }

  getHubs(): Observable<Hub[]> {
    return this.http.get<Hub[]>(`${this.apiUrl}/hubs`);
  }

  createHub(input: HubInput): Observable<Hub> {
    return this.http.post<Hub>(`${this.apiUrl}/hubs`, input);
  }

  updateHub(id: number, input: HubInput): Observable<Hub> {
    return this.http.put<Hub>(`${this.apiUrl}/hubs/${id}`, input);
  }

  deleteHub(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/hubs/${id}`);
  }

  getShipments(): Observable<ShipmentRecord[]> {
  return this.http.get<ShipmentRecord[]>(`${this.apiUrl}/shipments`);
}

getShipment(id: number): Observable<ShipmentRecord> {
  return this.http.get<ShipmentRecord>(`${this.apiUrl}/shipments/${id}`);
}

createShipment(input: ShipmentInput): Observable<ShipmentRecord> {
  return this.http.post<ShipmentRecord>(`${this.apiUrl}/shipments`, input);
}

updateShipment(id: number, input: ShipmentInput): Observable<ShipmentRecord> {
  return this.http.put<ShipmentRecord>(`${this.apiUrl}/shipments/${id}`, input);
}

deleteShipment(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/shipments/${id}`);
}

  getShipmentTimeline(trackingNumber: string): Observable<TrackingEvent[]> {
    return this.http.get<TrackingEvent[]>(
      `${this.apiUrl}/shipments/${encodeURIComponent(trackingNumber)}/timeline`
    );
  }

  getTrackingEvents(): Observable<TrackingEvent[]> {
    return this.http.get<TrackingEvent[]>(`${this.apiUrl}/tracking-events`);
  }

  createTrackingEvent(input: TrackingEventInput): Observable<TrackingEvent> {
    return this.http.post<TrackingEvent>(`${this.apiUrl}/tracking-events`, input);
  }

  correctTrackingEvent(
    id: number,
    input: TrackingEventInput
  ): Observable<TrackingEvent> {
    return this.http.put<TrackingEvent>(
      `${this.apiUrl}/tracking-events/${id}`,
      input
    );
  }

  deleteTrackingEvent(id: number, correctionRemark: string): Observable<void> {
    const params = new HttpParams().set('correctionRemark', correctionRemark);
    return this.http.delete<void>(
      `${this.apiUrl}/tracking-events/${id}`,
      { params }
    );
  }
}