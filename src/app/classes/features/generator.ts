import {Num} from "../../num";
import {Buyable} from "./buyable";
import {Generatable} from "./interfaces/generatable";
import {Styles} from "../enums/styles";
import {Storable} from "./interfaces/storable";
import {LocalStorageHelper} from "../helpers/local-storage-helper";
import {ResetKey} from "../enums/reset-key";
import {Multiplier} from "./multiplier";
import {Resetable} from "./interfaces/resetable";
import {Transaction} from "./interfaces/transaction";
import {Require} from "./interfaces/require";
import {Upgrade} from "./upgrade";
import {StatsService} from "../../services/stats.service";
import {Enhancable} from "./interfaces/enhancable";
import {Enhancement} from "./enhancements/enhancement";

export abstract class Generator extends Buyable implements Generatable, Storable, Resetable, Require, Enhancable {
  abstract displayName: string
  generates!: Generatable;
  baseMulMod: Num = new Num(1, 0);
  abstract baseMultiplier: Num;
  multiplier: Num = new Num(1, 0);
  mulMod: Num = new Num(1, 0);
  amount: Num = new Num(0, 0)
  bought: Num = new Num(0, 0)
  abstract type: string
  abstract resetId: ResetKey;
  abstract softResetId: ResetKey;
  abstract style: Styles
  abstract nav: string
  abstract subNav: string
  abstract globalMultiplier: Multiplier
  abstract stringRank: string
  abstract rank: number
  override calculationOrder: number = 1000

  localStorageHelper: LocalStorageHelper = new LocalStorageHelper('generators', this.getSaveKey())

  protected getGenerateAmount(): Num {
    return this.amount.mul(this.multiplier) as Num
  }

  /** Output for one unit of game time at the current amount and multiplier. */
  getGenerationRate(): Num {
    return this.isUnlocked() && this.isEnabled() ? this.getGenerateAmount() : Num.ZERO;
  }

  override run(speed: Num): any {
    // Build local multiplier (excluding globalMultiplier)
    let localMultiplier = this.baseMultiplier
      .mul(this.baseMulMod)
      .pow(this.bought)
      .mul(this.mulMod) as Num

    // Apply global transformation hook (e.g., challenge nerfs) to the generator's local multiplier
    localMultiplier = Multiplier.applyHook(localMultiplier, { source: this, kind: 'generator-local' })
    localMultiplier = Multiplier.applyHook(localMultiplier, { source: this, kind: this.type })
    localMultiplier = Multiplier.applyHook(localMultiplier, { source: this, kind: this.name })

    const combinedMultiplier = this.applyFinalMultiplierEffects(
      localMultiplier.mul(this.globalMultiplier.getNum(false)) as Num
    )
    this.multiplier = Multiplier.applyNeutronMeltdown(
      combinedMultiplier,
      this.globalMultiplier.neutronMeltdownImmune
    )
    if (this.isUnlocked() && this.isEnabled()) {
      this.generates.generate(this.getGenerateAmount().mul(speed) as Num)
    }
    this.baseMulMod = new Num(1, 0)
    this.mulMod = new Num(1, 0)
    this.correctCost();
  }

  /** Apply generator-type-specific effects to the complete local and global multiplier. */
  protected applyFinalMultiplierEffects(multiplier: Num): Num {
    return multiplier;
  }

  generate(amount: Num): any {
    this.amount = this.amount.add(amount)
  }

  getSaveCategory(): string {
    return "";
  }

  getSaveKey(): string {
    return this.name
  }

  save(): void {
    this.localStorageHelper = new LocalStorageHelper('generators', this.getSaveKey())
    this.localStorageHelper.saveNum(this.bought, 'bought')
    this.localStorageHelper.saveNum(this.amount, 'amount')
    this.localStorageHelper.save(this.firstUnlock, "firstUnlock");
    this.localStorageHelper.save(this.unlocked, 'unlocked')
    this.localStorageHelper.save(this.auto, 'auto')
    this.localStorageHelper.save(
      (this.enhancement instanceof Enhancement) ? this.enhancement.saveName : null,
      'enhancement'
    )
  }

  tryLoad(): void {
    this.localStorageHelper = new LocalStorageHelper('generators', this.getSaveKey())
    this.bought = this.localStorageHelper.loadNum(this.bought, 'bought')
    this.amount = this.localStorageHelper.loadNum(this.amount, 'amount')
    this.firstUnlock = this.localStorageHelper.load(this.firstUnlock, 'firstUnlock')
    this.unlocked = this.localStorageHelper.load(this.unlocked, 'unlocked')
    this.auto = this.localStorageHelper.load(this.auto, 'auto')

    const enhancementName = this.localStorageHelper.load(null, 'enhancement')
    this.enhancement = Enhancement.getBySaveName(enhancementName);
    this.enhancement?.add(this);
  }

  softReset(): void {
    this.amount = this.bought.copy()
  }

  reset(): void {
    if (this.hasBought()) {
      StatsService.addNum(this.name, 'totalReset', new Num(1, 0))
      StatsService.addNum(this.type, 'totalReset', new Num(1, 0))
      StatsService.addNum(this.type, 'totalResetAutomator', new Num(1, 0))
    }

    this.multiplier = this.baseMultiplier.copy();
    this.bought = new Num(0, 0)
    this.amount = new Num(0, 0)
    this.unlocked = this.startUnlocked
    this.requirement.forEach(requirement => {
      requirement.register();
    })

    this.init();
  }

  override buy(amount?: Num): Transaction {
    const transaction = super.buy(amount);
    StatsService.addNum(this.name, 'totalBoughtAutomator', transaction.amount)
    StatsService.addNum(this.name, 'totalBought', transaction.amount)
    return transaction
  }

  requirementSatisfied(amount: Num): boolean {
    return this.unlocked
  }

  getUpgrades(): Upgrade[] {
    return [];
  }

  allowedEnhancements: Enhancement[] = [];
  enhancement: Enhancement | null = null;

  canEnhance(): boolean {
    return true;
  }

  enhance(): void {
    if (this.enhancement instanceof Enhancement) {
      this.baseMulMod = this.baseMulMod.mul(this.enhancement.getMultiplier().mul(new Num(8, -1))) as Num
    }
  }

  enhancementString(enhancement: Enhancement): string {
    return "Enhance to multiply the buy multiplier by "+enhancement.getMultiplier().mul(new Num(8, -1)).toString(2)+"x";
  }
}
