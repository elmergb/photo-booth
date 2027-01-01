import {useMemo,useSyncExternalStore} from 'react';
import type {Catalog} from '../../../shared/catalog';
import {createDraft,autofill} from '../../../shared/design/model';
import {Surface} from '../designs/Surface';
import {designs} from '../designs/store';
import {cameraRuntime} from '../camera/runtime';
import {useSession} from '../../stores/session';
export function CatalogPreview({catalog,layoutId,templateId}:{catalog:Catalog;layoutId:string;templateId:string}){const media=useSyncExternalStore(cameraRuntime.subscribe,cameraRuntime.snapshot);const s=useSession();const draft=useMemo(()=>{const product=catalog.products.find(p=>p.id===s.productId&&p.layoutIds.includes(layoutId))??catalog.products.find(p=>p.layoutIds.includes(layoutId))!;return autofill(createDraft(s.sessionId,catalog,product.id,layoutId,templateId),media.photos)},[catalog,s.productId,s.sessionId,layoutId,templateId,media.photos]);return <Surface draft={draft} photos={media.photos} resources={designs.resources} placeholder="pitik://app/assets/preview-images/portrait.svg"/>}
