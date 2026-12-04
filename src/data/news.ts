import {withArticleCover} from '../../cms/studio/news-covers.mjs';
import {records,localized} from './content';
import fallback from './news.json';
import {sortArticles} from '../lib/news.mjs';
export function newsArticles(locale='es'){
 const managed=records.filter(row=>row.kind==='article');
 const rows=managed.length?managed:records.length?[]:fallback;
 return sortArticles(rows).map(row=>withArticleCover(localized(row,locale)));
}
