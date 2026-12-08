import { Component } from '@angular/core';
import {GeneratorRecord} from "../../../classes/records/generators/generator-record";
import {Upgrade} from "../../../classes/features/upgrade";
import {UpgradeRecord} from "../../../classes/records/upgrades/upgrade-record";
import {RedGenerator} from "../../../classes/features/generators/red-generator";
import {BluePhaseService} from '../../../services/blue-phase.service';
import {ElementCardEffects} from '../../../classes/features/elements/blue-element';
import {Num} from '../../../num';
import {TickService} from '../../../services/tick.service';
import {TimeHelper} from '../../../classes/helpers/time-helper';

@Component({
    selector: 'app-red',
    templateUrl: './red.component.html',
    styleUrls: ['./red.component.css'],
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
  upgrades: Upgrade[] = [
    this.extension,
    UpgradeRecord.redGeneratorBooster,
  ];
  infoText: string[] = [
    'Welcome to Particle Generations! This is the Red Generators tab, your starting point in the game.',
    'Red generators form the foundation of particle production. The first generator produces red particles directly, while higher-tier generators (2nd, 3rd, etc.) produce the generators below them.',
    'Red Extensions unlock additional generator slots. You can have up to 5 different red generators active at once. Extensions become more valuable as you progress and unlock new boosts.',
    'Focus on balancing your generator purchases - higher tiers are more expensive but generate multiple lower-tier generators. This exponential growth is key to progression!'
  ]
  constructor(public bluePhase: BluePhaseService, private tick: TickService) {}

  getRedParticlesPerSecond(): Num {
    return GeneratorRecord.firstRedGenerator.getGenerationRate()
      .mul(this.tick.getGameSpeedPerSecond());
  }

  getExtensionEta(productionPerSecond: Num): string {
    if (this.extension.isMaxed()) return 'Maxed';
    if (!this.extension.isUnlocked() || !this.extension.isEnabled()) return 'Unavailable';
    if (this.extension.isBuyable()) return 'Ready to buy';
    if (!productionPerSecond.gt(Num.ZERO)) return 'No production yet';

    const remaining = this.extension.cost.sub(this.extension.currency.amount);
    const seconds = Math.max(1, Math.ceil(remaining.div(productionPerSecond).toNumber()));
    if (seconds > 365 * 86400 * 1000) return 'Over 1,000 years';
    return 'About ' + TimeHelper.formatDuration(seconds * 1000, 'yy dd hh:mm:ss').trim();
  }
}
