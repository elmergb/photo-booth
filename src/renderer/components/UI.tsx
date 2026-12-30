import type {ButtonHTMLAttributes,ReactNode} from 'react';
import {ArrowRight,Check,Heart} from 'lucide-react';
export function Logo(){return <span className="logo">Pitik<span>*</span></span>}
export function Action({children,...props}:ButtonHTMLAttributes<HTMLButtonElement>){return <button {...props} className={'action '+(props.className??'')}>{children}<ArrowRight aria-hidden="true"/></button>}
export function Selected(){return <span className="selection-mark"><Check size={20}/><span className="sr-only">Selected</span></span>}
export function Favorite({active,onClick}:{active:boolean;onClick:()=>void}){return <button className={'icon-button favorite '+(active?'is-favorite':'')} aria-label={active?'Remove from favorites':'Add to favorites'} aria-pressed={active} onClick={onClick}><Heart fill={active?'currentColor':'none'} aria-hidden="true"/></button>}
export function PreviewPanel({children}: {children:ReactNode}){return <aside className="preview-panel">{children}</aside>}
