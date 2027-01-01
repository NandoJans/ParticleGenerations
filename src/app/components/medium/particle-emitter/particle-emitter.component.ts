import {Component, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'app-particle-emitter',
    templateUrl: './particle-emitter.component.html',
    styleUrls: ['./particle-emitter.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ParticleEmitterComponent implements OnInit {
  @Input() type: string | undefined;
  constructor() { }

  ngOnInit(): void {

  }
}
