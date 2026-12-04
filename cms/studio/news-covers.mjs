const covers={
 'news-educacion-trading':'/assets/news/trading-education.webp',
 'news-mentoria-personal':'/assets/news/personal-mentoring.webp',
};
export const articleCover=(row={})=>row.image||covers[row.id]||'';
export const withArticleCover=row=>row.kind==='article'?{...row,image:articleCover(row)}:row;
export function publicCoverURL(row,website){
 const image=articleCover(row);
 if(!/^\/(?:assets|_cms)\/[\w/.-]+\.(?:webp|png|jpe?g|avif)$/i.test(image)||image.includes('..'))return '';
 const base=new URL(website);return base.protocol==='https:'?new URL(image,base).href:'';
}
