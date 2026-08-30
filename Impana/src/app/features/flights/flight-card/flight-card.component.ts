import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Flight } from '../../../core/models/interfaces';

@Component({
  selector: 'app-flight-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './flight-card.component.html',
  styleUrl: './flight-card.component.css'
})
export class FlightCardComponent {
  @Input() flight!: Flight;
  @Output() viewDetails = new EventEmitter<void>();

  public onViewDetails() {
    this.viewDetails.emit();
  }

  public getStopsLabel(): string {
    if (this.flight.stops === 0) return 'Non-stop';
    if (this.flight.stops === 1) return '1 Stop';
    return `${this.flight.stops} Stops`;
  }
}
