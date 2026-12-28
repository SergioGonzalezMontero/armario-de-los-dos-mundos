/**
 * Vida, cordura, experiencia y botones.
 */
import { byId } from '../core/dom.js';
import { clamp } from '../core/math.js';
import { state } from '../core/state.js';
import { armorPieces, boyHair, girlHair, heldWeapons } from '../entities/hero-model.js';
import { maxHealth, xpToNextLevel } from '../gameplay/stats.js';
import { altars, chests, pickups } from '../world/props.js';
import { fireflies } from '../world/registry.js';

export function drawBars() {
  const max = maxHealth();
  const current = Math.ceil(state.health);
  if (drawBars.lastHealth !== current + '/' + max) {
    drawBars.lastHealth = current + '/' + max;
    byId('hpn').textContent = current + ' / ' + max;
    byId('hpb').firstElementChild.style.transform = `scaleX(${clamp(state.health / max, 0, 1)})`;
  }

  const sanityPercent = Math.ceil(state.sanity);
  if (drawBars.lastSanity !== sanityPercent) {
    drawBars.lastSanity = sanityPercent;
    byId('san').textContent = sanityPercent + ' %';
    byId('sab').firstElementChild.style.transform = `scaleX(${state.sanity / 100})`;
    byId('sab').classList.toggle('low', sanityPercent < 25);
  }
}

export function refreshHud() {
  drawBars();
  byId('lvl').textContent = 'Nivel ' + state.hero.level;
  const xpText = document.createElement('b');
  xpText.textContent = `${state.hero.xp}/${xpToNextLevel()}`;
  byId('lvl').append(' ', xpText);
  byId('xpb').style.transform = `scaleX(${state.hero.xp / xpToNextLevel()})`;
  byId('count').textContent = state.firefliesFound + '/' + fireflies.length;
  byId('keytag').hidden = !state.hasKey || state.gateOpen;
  for (const k in armorPieces) {
    for (const g of armorPieces[k]) {
      g.visible = Object.values(state.hero.equipped).includes(k);
    }
  }

  for (const g of [boyHair, girlHair]) {
    g.scale.setScalar(state.hero.equipped.casco ? 0.93 : 1);
  }

  for (const chest of chests) {
    chest.w.visible = !state.hero.inventory.includes(chest.id);
  }

  byId('pts').hidden = !state.hero.points;
  byId('pts').textContent = state.hero.points;
  byId('weap').hidden = !state.hero.weapon;
  byId('weap').textContent =
    {
      hacha: 'Hacha',
      arco: 'Arco',
      espada: 'Espada',
    }[state.hero.weapon] || '';
  byId('flk').textContent = 'Frascos ' + state.hero.flasks;
  byId('fl').textContent = 'Frasco ' + state.hero.flasks;
  for (const k in heldWeapons) {
    heldWeapons[k].visible = state.hero.weapon === k;
  }

  byId('hit').hidden = !state.hero.weapon;
  byId('inv').hidden = !state.hero.skills.invisible;
  byId('inv').style.opacity = state.invisibleFor > 0 || state.invisibleCooldown > 0 ? 0.45 : 1;
  for (const pickup of pickups) {
    pickup.w.visible = !state.hero.weapons.includes(pickup.id);
  }

  for (const altar of altars) {
    altar.o.visible = altar.h.visible = !state.hero.skills[altar.id];
  }
}
