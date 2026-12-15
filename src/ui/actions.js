// Downloads shared by the start page and the editor.
import { widgetHtml, designName, slug } from '../lib/widget.js';
import { SOURCES } from '../lib/sources.js';
import { download } from '../lib/files.js';

export const labelsOf = (t) => ({ bestLap: t('delta.label') });
export const widgetText = (design, t) => widgetHtml(design, SOURCES, labelsOf(t));
export function downloadWidget(design, t) {
  download(`${slug(designName(design))}.html`, widgetText(design, t), 'text/html');
}
export function downloadDesign(design) {
  download(`${slug(designName(design))}.widget-design.json`, JSON.stringify(design, null, 1), 'application/json');
}
