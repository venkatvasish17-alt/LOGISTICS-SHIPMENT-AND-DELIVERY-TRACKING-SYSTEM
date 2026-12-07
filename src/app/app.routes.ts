import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Customers } from './pages/customers/customers';
import { Drivers } from './pages/drivers/drivers';
import { Hubs } from './pages/hubs/hubs';
import { Shipments } from './pages/shipments/shipments';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'customers', component: Customers },
  { path: 'drivers', component: Drivers },
  { path: 'hubs', component: Hubs },
  { path: 'shipments', component: Shipments },
  { path: '**', redirectTo: '' }
];