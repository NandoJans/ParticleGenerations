import {Component, ChangeDetectionStrategy} from '@angular/core';
import {HoldingRecord} from '../../../classes/records/holdings/holding-record';
import {Holding} from '../../../classes/features/holding';
import {UpgradeRecord} from '../../../classes/records/upgrades/upgrade-record';
import {NuclearUpgrade} from '../../../classes/features/upgrades/nuclear-upgrade';
import {NuclearConfig} from '../../../classes/config/nuclear-config';
import {ChargerRecord} from '../../../classes/records/charger/charger-record';
import {ChallengeRecord} from '../../../classes/records/challenges/challenge-record';
import {ChallengeService} from '../../../services/interactables/challenge.service';
import {Num} from '../../../num';
import {App} from '../../../App';
import {GreenKeyHolding} from '../../../classes/features/holdings/green-key-holding';
import {GreenKeyUpgrade} from '../../../classes/features/upgrades/green-key-upgrade';
import {GreenEnhancement} from '../../../classes/features/enhancements/green-enhancement';
import {EnhancementRecord} from '../../../classes/records/enhancement-record';
import {MultiplierRecord} from '../../../classes/records/multipliers/multiplier-record';

@Component({
  selector: 'app-green-nuclear',
  templateUrl: './green-nuclear.component.html',
  styleUrl: './green-nuclear.component.css',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class GreenNuclearComponent {
  nuclearPotential: Holding = HoldingRecord.nuclearPotential;
  nuclearFission: Holding = HoldingRecord.nuclearFission;
  greenKeys: GreenKeyHolding = HoldingRecord.greenKeys;
  greenKeyUpgrade: GreenKeyUpgrade = UpgradeRecord.greenKey;
  greenEnhancement: GreenEnhancement = EnhancementRecord.green;
  upgrades: NuclearUpgrade[] = UpgradeRecord.nuclearUpgrades;

  constructor(private challengeService: ChallengeService) {}

  getPotentialGain(): Num {
    if (HoldingRecord.darkStarHolding.amount.lt(NuclearConfig.minimumDarkStars)) {
      return Num.ZERO;
    }

    const darkStarGain = HoldingRecord.darkStarHolding.amount.pow(NuclearConfig.potentialDarkStarPower);
    const totalChargerTiers = ChargerRecord.darkStarChargerList.reduce(
      (total, charger) => total.add(charger.highestTier),
      Num.ZERO
    );
    const bonusTiers = totalChargerTiers.sub(NuclearConfig.potentialChargerTierStart);
    const tierBonus = bonusTiers.lt(Num.ZERO)
      ? Num.ONE
      : NuclearConfig.potentialChargerTierBase.pow(bonusTiers);
    return darkStarGain.mul(tierBonus).mul(this.getPotentialGainMultiplier()).floor();
  }

  getPotentialGainMultiplier(): Num {
    const upgrade = UpgradeRecord.nuclearPotentialGainNuclear;
    return upgrade.buffer.pow(upgrade.amount).mul(MultiplierRecord.nuclearPotentialGain.getNum());
  }

  canScram(): boolean {
    return this.getPotentialGain().greq(Num.ONE);
  }

  scramReactor(): void {
    const gain = this.getPotentialGain();
    if (gain.lt(Num.ONE)) return;

    this.challengeService.resetChallengeProgress(ChallengeRecord.darkGalaxy);
    HoldingRecord.darkStarHolding.reset();
    HoldingRecord.darkStarHolding.save();
    ChargerRecord.darkStarChargerList.forEach(charger => {
      charger.reset();
      charger.save();
    });
    HoldingRecord.nuclearPotential.add(gain);
    HoldingRecord.nuclearPotential.save();
    App.next();
  }
}
