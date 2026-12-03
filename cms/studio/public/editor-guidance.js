export const editingKinds={
 seo:{label:'SEO · Ajustes protegidos',symbol:'!',help:'Las reglas SEO y los bloqueos explícitos requieren tu contraseña SEO.'},
 text:{label:'Texto editable · Haz clic',symbol:'✎',help:'Puedes actualizar este texto. Conserva las expresiones protegidas de la sección.'},
 media:{label:'Fotos y vídeos · Subir archivos',symbol:'↑',help:'Sube o reemplaza tus fotografías, portadas y vídeos en las zonas azules.'}
};
export function guidanceBadge(kind){const item=editingKinds[kind];return `<span class="editing-badge" data-editing-kind="${kind}"><span aria-hidden="true">${item.symbol}</span> ${item.label}</span>`;}
export function editingLegend(){return `<nav class="editing-legend color-legend" aria-label="Guía de colores para editar"><a href="#seo" data-editing-kind="seo">${guidanceBadge('seo')}</a><span data-editing-kind="text">${guidanceBadge('text')}</span><a href="#gallery" data-editing-kind="media">${guidanceBadge('media')}</a></nav>`;}
