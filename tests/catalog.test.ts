import {describe,it,expect} from 'vitest';
import {catalog,raw} from './fixture';
import {validateCatalog,photoCount,filterTemplates,calendarDays} from '../src/shared/catalog';
describe('catalog validation',()=>{
 it('loads the complete catalog and counts repeated assignments once',()=>{expect(catalog.products).toHaveLength(10);expect(catalog.templates).toHaveLength(6);expect(photoCount(catalog.layouts.find(l=>l.id==='double')!)).toBe(4)});
 it.each(['duplicate','reference','geometry','asset','category','repeat'])('rejects invalid %s',kind=>{const c=structuredClone(raw);if(kind==='duplicate')c.products.push(c.products[0]!);if(kind==='reference')c.products[0]!.layoutIds=['absent'];if(kind==='geometry')c.layouts[0]!.slots[0]!.w=2;if(kind==='asset')c.templates[0]!.asset='../../secret.svg';if(kind==='category')c.templates[0]!.categoryIds=['absent'];if(kind==='repeat')c.layouts[0]!.slots[0]!.assignment='missing';expect(()=>validateCatalog(c)).toThrow()});
 it('rejects missing assets through the filesystem boundary',()=>expect(()=>validateCatalog(raw,()=>false)).toThrow('Missing'));
 it('combines query/category/favorites and hides incompatible styles',()=>{expect(filterTemplates(catalog,'single','paint','retro',[])).toHaveLength(1);expect(filterTemplates(catalog,'single','paint','calendar',[])).toHaveLength(0);expect(filterTemplates(catalog,'single','','favorites',['paint'])).toHaveLength(1);expect(filterTemplates(catalog,'unknown','','all',[])).toHaveLength(0)});
 it('generates leap dates and the correct weekday offset',()=>{const days=calendarDays(2024,1);expect(days.filter(x=>x!==null)).toHaveLength(29);expect(days.indexOf(1)).toBe(4);expect(calendarDays(2025,1).filter(x=>x!==null)).toHaveLength(28)});
});
