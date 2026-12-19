// Downloads shared by the start page and the editor.
import { widgetHtml, designName, slug } from '../lib/widget.js';
import { SOURCES } from '../lib/sources.js';
import { download } from '../lib/files.js';

const R = () => globalThis.WidgetGarageRuntime;
const WS = ['groupGeneral', 'groupLook', 'groupDrag', 'groupShow', 'units', 'unitAuto', 'size', 'preset', 'asDesigned', 'custom', 'customHelp',
  'goodFrom', 'perfectFrom', 'overFrom', 'zoneHelp', 'beep', 'beepHelp', 'toggle', 'nextPreset'];
// texts the widget shows in the game's settings, in the user's language
export const labelsOf = (t) => ({
  bestLap: t('delta.label'),
  ...Object.fromEntries(WS.map((k) => [k, t(`ws.${k}`)])),
  good: t('color.good'), perfect: t('color.perfect'), over: t('color.over'),
  roles: Object.fromEntries(R().ROLES.map((r) => [r, t(`role.${r}`)])),
  presets: new Proxy({}, { get: (_, id) => (typeof id === 'string' ? t(`pal.${id}`) : undefined) }),
  parts: { customtext: t('el.customtext'), clock: t('el.clock'), delta: t('el.delta'), shift: t('el.shift'), shiftleft: t('el.shiftleft'), boost: t('el.boost'), nitrous: t('el.nitrous'), lamps: t('el.lamps') },
});
export const widgetText = (design, t) => widgetHtml(design, SOURCES, labelsOf(t));
export function downloadWidget(design, t) {
  download(`${slug(designName(design))}.html`, widgetText(design, t), 'text/html');
}
export function downloadDesign(design) {
  download(`${slug(designName(design))}.widget-design.json`, JSON.stringify(design, null, 1), 'application/json');
}
