import { debugCalendar, rewards } from './bonuses'
import { extraRanks, items, weather, lastDay } from './rules'
import type { RewardKind, Trial } from './model'
const field = (s: string) =>
  document.querySelector<HTMLInputElement | HTMLSelectElement>(s)!

// Ce formulaire prépare une tentative isolée. Aucun accès à la sauvegarde.
export function debugForm(
  config: Trial,
  dialog: (title: string, html: string, label: string, fn: () => void) => void,
  launch: (settings: Trial) => void,
  showEnding: () => void,
) {
  const $ = (s: string) => document.querySelector<HTMLElement>(s)!
  const days = Array.from(
    { length: lastDay },
    (_, i) =>
      '<option value="' +
      (i + 1) +
      '">' +
      (i + 1) +
      ' · ' +
      weather(i + 1).label +
      '</option>',
  ).join('')
  const fields = items
    .map(
      ([name], i) =>
        '<label>' + name + '<select id="rank' + i + '"></select></label>',
    )
    .join('')
  dialog(
    'Mode debug',
    '<p>Tests isolés · Ta sauvegarde et ton record restent intacts.</p><div class="selects"><label>Campagne<select id="mode"><option value="0">Normale</option><option value="1">New Game+</option></select></label><label>Jour<select id="stage">' +
      days +
      '</select></label><label>Graine<input id="seed" type="number" min="1" max="999999"></label><label>Crottes ramassées<input id="stock" type="number" min="0" max="99999"></label></div><div class="ranks">' +
      fields +
      '</div><div class="bonusTest"><label>Bonus rare <select id="reward"><option value="auto">Automatique</option><option value="off">Désactivé</option></select></label><span id="effect"></span></div><div class="catTest"><label>Premier mouvement de Félix <select id="catMove"><option value="auto">Automatique</option><option value="fake">Feinte</option><option value="stealth">Cadeau furtif</option><option value="double">Double service</option><option value="sprint">Sprint de soulagement</option></select></label></div><div class="presets"><button id="empty">À zéro</button><button id="maxed">Au maximum</button><button id="randomize">Nouvelle graine</button></div><p>R pour rejouer · F2 pour régler · Même graine, mêmes tirages</p><button id="exitDebug">Accueil</button><button id="seeEnd">Voir la fin</button>',
    'Tester le jour',
    () => launch(configure()),
  )
  field('#catMove').value = config.catMove || 'auto'
  const selector = document.querySelector<HTMLSelectElement>('#reward')!
  for (const [key, [name]] of Object.entries(rewards))
    selector.add(new Option(name, key))
  selector.value = config.reward || 'auto'
  const refreshBonus = () => {
    $('#effect').textContent =
      rewards[selector.value as RewardKind]?.[1] ||
      (selector.value === 'off'
        ? 'Aucun bonus rare.'
        : 'Jours ' +
          debugCalendar(readSeed(), !!+field('#mode').value).join(', ') +
          '.')
  }
  field('#stage').value = String(config.day)
  field('#mode').value = String(+config.plus)
  field('#seed').value = String(config.seed)
  field('#stock').value = String(config.bank)
  refreshBonus()
  selector.onchange = field('#seed').oninput = refreshBonus
  function ranks(values: number[]) {
    items.forEach((item, i) => {
      const max = item[3] + (+field('#mode').value ? extraRanks[i] : 0)
      const select = field('#rank' + i)
      select.innerHTML = Array.from(
        { length: max + 1 },
        (_, n) => '<option value="' + n + '">' + n + ' / ' + max + '</option>',
      ).join('')
      select.value = String(Math.min(max, values[i]))
    })
  }
  function readSeed() {
    return Math.min(999999, Math.max(1, parseInt(field('#seed').value) || 1))
  }
  function configure(): Trial {
    return {
      day: +field('#stage').value,
      plus: !!+field('#mode').value,
      seed: readSeed(),
      catMove: field('#catMove').value as Trial['catMove'],
      reward: field('#reward').value as Trial['reward'],
      bank: Math.min(99999, Math.max(0, parseInt(field('#stock').value) || 0)),
      levels: items.map((_, i) => +field('#rank' + i).value),
    }
  }
  ranks(config.levels)
  $('#mode').onchange = () => {
    ranks(configure().levels)
    refreshBonus()
  }
  $('#maxed').onclick = () => ranks(items.map(() => 99))
  $('#empty').onclick = () => ranks(items.map(() => 0))
  $('#randomize').onclick = () => {
    field('#seed').value = String(1 + Math.floor(Math.random() * 999999))
    refreshBonus()
  }
  $('#exitDebug').onclick = () =>
    location.replace(location.href.split(/[?#]/)[0] + '?debug=0')
  $('#seeEnd').onclick = () => {
    launch(configure())
    showEnding()
  }
}
