import { Component, ChangeDetectionStrategy } from '@angular/core';
import {GeneratorRecord} from "../../../classes/records/generators/generator-record";
import {App} from "../../../App";
import {UpgradeRecord} from "../../../classes/records/upgrades/upgrade-record";
import {RedGenerator} from "../../../classes/features/generators/red-generator";
import {BluePhaseService} from '../../../services/blue-phase.service';
import {ElementCardEffects} from '../../../classes/features/elements/blue-element';
import {Num} from '../../../num';

@Component({
    selector: 'app-red',
    templateUrl: './red.component.html',
    styleUrls: ['./red.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class RedComponent {
  readonly elementEffects = ElementCardEffects;
  readonly zero = Num.ZERO;
  readonly one = Num.ONE;
  generators: RedGenerator[] = [
    GeneratorRecord.firstRedGenerator,
    GeneratorRecord.secondRedGenerator,
    GeneratorRecord.thirdRedGenerator,
    GeneratorRecord.fourthRedGenerator,
    GeneratorRecord.fifthRedGenerator,
  ];
  readonly extension = UpgradeRecord.redGeneratorExtension;
  readonly booster = UpgradeRecord.redGeneratorBooster;

  get nextGenerator() {
    return this.generators.find(generator => !generator.isUnlocked());
  }

  get extensionProgress(): number {
    if (this.extension.isBuyable()) return 100;
    return Math.max(0, Math.min(99, Math.floor(
      this.extension.currency.amount.div(this.extension.cost).toNumber() * 100
    )));
  }

  output(generator: RedGenerator): Num {
    return generator.isEnabled() && !App.isHalting() ? generator.amount.mul(generator.multiplier) : Num.ZERO;
  }
  infoText: string[] = [
    'Welcome to Particle Generations! This is the Red Generators tab, your starting point in the game.',
    'Red generators form the foundation of particle production. The first generator produces red particles directly, while higher-tier generators (2nd, 3rd, etc.) produce the generators below them.',
    'Red Extensions unlock additional generator slots. You can have up to 5 different red generators active at once. Extensions become more valuable as you progress and unlock new boosts.',
    'Focus on balancing your generator purchases - higher tiers are more expensive but generate multiple lower-tier generators. This exponential growth is key to progression!'
  ]
  constructor(public bluePhase: BluePhaseService) {

  }

  protected readonly RedGenerator = RedGenerator;
}
