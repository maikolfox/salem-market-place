import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

interface TimelineEvent {
  date: string;
  commentaire: string;
  auteur: string;
  status: string;
}

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './timeline.component.html',
})
export class TimelineComponent {
  @Input() events: TimelineEvent[] = [];

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'text-yellow-500 bg-yellow-100';
      case 'completed':
        return 'text-green-500 bg-green-100';
      case 'failed':
        return 'text-red-500 bg-red-100';
      default:
        return 'text-gray-500 bg-gray-100';
    }
  }

  getStatusIcon(status: string): string {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'schedule'; // Clock icon
      case 'completed':
        return 'check_circle'; // Check circle icon
      case 'failed':
        return 'cancel'; // Cancel icon
      default:
        return 'info'; // Info icon
    }
  }
}