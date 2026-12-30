import {beforeEach,describe,it,expect} from 'vitest';
import {catalog} from './fixture';
import {begin,navigate,useSession,selectProduct,selectLayout,selectTemplate,toggleFavorite,resetSession,progress} from '../src/renderer/stores/session';
beforeEach(resetSession);
describe('customer session',()=>{
 it('takes the product path, preserving selections on back navigation',()=>{begin('product');selectProduct(catalog,'portrait');navigate(catalog,'layouts');selectLayout(catalog,'single');navigate(catalog,'templates');selectTemplate(catalog,'paint');navigate(catalog,'camera');expect(useSession.getState().stage).toBe('camera');navigate(catalog,'templates');expect(useSession.getState().templateId).toBe('paint');expect(progress(useSession.getState())).toEqual({current:3,total:4})});
 it('bypasses all product selection in photo-first mode',()=>{begin('photos');expect(useSession.getState().stage).toBe('camera');expect(useSession.getState().productId).toBeUndefined();expect(progress(useSession.getState())).toEqual({current:1,total:1})});
 it('prevents invalid forward navigation',()=>{begin('product');navigate(catalog,'templates');navigate(catalog,'camera');expect(useSession.getState().stage).toBe('products');selectLayout(catalog,'single');selectTemplate(catalog,'paint');expect(useSession.getState().layoutId).toBeUndefined()});
 it('retains compatible selections and clears incompatible dependents',()=>{begin('product');selectProduct(catalog,'portrait');selectLayout(catalog,'single');selectTemplate(catalog,'paint');selectProduct(catalog,'keychain');expect(useSession.getState().templateId).toBe('paint');selectProduct(catalog,'strip');expect(useSession.getState().layoutId).toBeUndefined();expect(useSession.getState().templateId).toBeUndefined()});
 it('revalidates templates when the layout changes',()=>{const c=structuredClone(catalog);c.templates[0]!.layoutIds=['grid'];begin('product');selectProduct(c,'classic');selectLayout(c,'grid');selectTemplate(c,'paint');selectLayout(c,'pair');expect(useSession.getState().templateId).toBeUndefined()});
 it('resets favorites, branch and selections under a new session ID',()=>{const old=useSession.getState().sessionId;toggleFavorite('paint');begin('photos');resetSession();expect(useSession.getState().favorites).toEqual([]);expect(useSession.getState().mode).toBeNull();expect(useSession.getState().sessionId).not.toBe(old)});
});
