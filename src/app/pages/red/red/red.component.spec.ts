import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneratorRecord } from '../../../classes/records/generators/generator-record';
import { UpgradeRecord } from '../../../classes/records/upgrades/upgrade-record';
import { Num } from '../../../num';
import { BluePhaseService } from '../../../services/blue-phase.service';
import { TickService } from '../../../services/tick.service';
import { RedComponent } from './red.component';

describe('RedComponent', () => {
  let fixture: ComponentFixture<RedComponent>;
  const extension = UpgradeRecord.redGeneratorExtension;
  let previousBalance: Num;
  let previousCost: Num;

  beforeEach(async () => {
    previousBalance = extension.currency.amount;
    previousCost = extension.cost;
    extension.currency.amount = new Num(1, 1);
    extension.cost = new Num(1, 3);

    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [RedComponent],
      providers: [
        {provide: BluePhaseService, useValue: {getBoronCardProgressPercent: () => 0}},
        {provide: TickService, useValue: {getGameSpeedPerSecond: () => new Num(2, 0)}},
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(RedComponent);
    fixture.componentInstance.generators.forEach((generator, index) => {
      spyOn(generator, 'isFirstUnlocked').and.returnValue(index === 0);
    });
    spyOn(extension, 'isFirstUnlocked').and.returnValue(true);
    spyOn(extension, 'isUnlocked').and.returnValue(true);
    spyOn(extension, 'isEnabled').and.returnValue(true);
  });

  afterEach(() => {
    extension.currency.amount = previousBalance;
    extension.cost = previousCost;
  });

  function telemetry(): string {
    return fixture.nativeElement.querySelector('.foundry-telemetry').textContent;
  }

  it('keeps system upgrades beside discovered generator tiers without empty rows', () => {
    fixture.detectChanges();

    const grid = fixture.nativeElement.querySelector('.foundry-grid');
    expect(grid.querySelectorAll('.generator-card').length).toBe(1);
    expect(grid.querySelector('.control-bay app-upgrade')).not.toBeNull();

    (GeneratorRecord.secondRedGenerator.isFirstUnlocked as jasmine.Spy).and.returnValue(true);
    fixture.detectChanges();
    expect(grid.querySelectorAll('.generator-card').length).toBe(2);
  });

  it('shows the current generation rate and updates the ETA after earning or spending RP', () => {
    const rate = spyOn(GeneratorRecord.firstRedGenerator, 'getGenerationRate').and.returnValue(Num.ONE);
    fixture.detectChanges();

    expect(telemetry()).toContain('2.00 RP/s');
    expect(telemetry()).toContain('About 00:08:15');

    extension.currency.amount = new Num(1, 3);
    fixture.detectChanges();
    expect(telemetry()).toContain('Ready to buy');

    extension.currency.amount = new Num(5, 2);
    rate.and.returnValue(Num.TWO);
    fixture.detectChanges();
    expect(telemetry()).toContain('4.00 RP/s');
    expect(telemetry()).toContain('About 00:02:05');
  });

  it('does not show a countdown with no production or when the extension is disabled', () => {
    const rate = spyOn(GeneratorRecord.firstRedGenerator, 'getGenerationRate').and.returnValue(Num.ZERO);
    fixture.detectChanges();
    expect(telemetry()).toContain('0 RP/s');
    expect(telemetry()).toContain('No production yet');

    rate.and.returnValue(Num.ONE);
    (extension.isEnabled as jasmine.Spy).and.returnValue(false);
    fixture.detectChanges();
    expect(telemetry()).toContain('Unavailable');
  });

  it('bounds durations for very large prices', () => {
    spyOn(GeneratorRecord.firstRedGenerator, 'getGenerationRate').and.returnValue(Num.ONE);
    extension.cost = new Num(1, 500);
    fixture.detectChanges();
    expect(telemetry()).toContain('Over 1,000 years');
  });
});
