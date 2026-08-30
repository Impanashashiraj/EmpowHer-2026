import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../shared/components/toast/toast.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css'
})
export class SettingsComponent {
  private toastService = inject(ToastService);

  public notifAirlines = true;
  public notifFlights = true;
  public notifReschedules = true;
  public notifCancellations = true;
  public notifPayments = true;

  public themeMode = 'LIGHT';

  public saveSettings(event: Event) {
    event.preventDefault();
    this.toastService.success('System preferences saved successfully.');
  }
}
