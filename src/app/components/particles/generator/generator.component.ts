import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {App} from '../../../App';
import {Num} from "../../../num";
import {Generator} from "../../../classes/features/generator";
import {GeneratorRecord} from "../../../classes/records/generators/generator-record";
import {EnhancementService} from "../../../services/enhancement.service";
import {faLock} from "@fortawesome/free-solid-svg-icons";

@Component({
    selector: 'app-generator',
    templateUrl: './generator.component.html',
    styleUrls: ['./generator.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class GeneratorComponent {
  @Input() generator: Generator = GeneratorRecord.firstRedGenerator;

  @Input() tubeOutput = '';
  private laneIndices: number[] = [];

  get lanes(): number[] {
    if (this.laneIndices.length !== this.generator.rank) {
      this.laneIndices = Array.from({length: this.generator.rank}, (_, index) => index);
    }
    return this.laneIndices;
  }

  get travelSeconds(): number {
    const exponent = Math.min(200, Math.max(1, this.generator.multiplier.exponent));
    const speed = 1 + 9 * (exponent - 1) / 199;
    return 6 / speed;
  }

  get outputRate(): Num {
    if (!this.isEnabled() || !this.isUnlocked() || App.isHalting()) return Num.ZERO;
    return this.generator.amount.mul(this.generator.multiplier);
  }

  constructor(
    private enhancementService: EnhancementService
  ) {}

  getAmount(): Num {
    return this.generator.amount;
  }

  getBought(): Num {
    return this.generator.bought;
  }


  getDisplayName(): string {
    return this.generator.displayName;
  }

  getCost(): Num {
    return this.generator.cost;
  }

  getMultiplier(): Num {
    return this.generator.multiplier;
  }

  buy() {
    if (this.isEnhancing()) {
      this.enhancementService.enhance(this.generator);
    } else if (this.getIsBuyable()) {
      this.generator.buy();
    }
  }

  getIsBuyable(): boolean {
    return this.generator.isBuyable() && !this.generator.auto;
  }

  getCurrencyAbbreviation() {
    return this.generator.currency.abbreviation;
  }

  isEnhancing(): boolean {
    return this.enhancementService.isEnhancing() && this.generator.allowedEnhancements.includes(this.enhancementService.enhancing!) && this.generator.enhancement !== this.enhancementService.enhancing;
  }

  getEnhancementStyle(): string {
    if (this.enhancementService.enhancing) {
      return this.enhancementService.enhancing.style;
    }
    return '';
  }

  isEnhanced() {
    return this.generator.enhancement !== null;
  }

  getEnhancedStyle() {
    return this.generator.enhancement?.style;
  }

  getEnhancementString(): string {
    if (this.enhancementService.enhancing) {
      return this.generator.enhancementString(
        this.enhancementService.enhancing
      );
    }
    return '';
  }

  isEnabled() {
    return this.generator.isEnabled();
  }

  isUnlocked() {
    return this.generator.isUnlocked();
  }

  protected readonly faLock = faLock;
}
