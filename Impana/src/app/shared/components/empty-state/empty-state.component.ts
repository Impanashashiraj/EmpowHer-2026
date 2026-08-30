import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css'
})
export class EmptyStateComponent {
  @Input() icon = 'sentiment_dissatisfied';
  @Input() title = 'No results found';
  @Input() message = 'Try changing your filters or searching again.';
  @Input() buttonText = '';

  @Output() action = new EventEmitter<void>();

  public onAction() {
    this.action.emit();
  }
}
