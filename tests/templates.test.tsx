import {beforeEach,it,expect,vi} from 'vitest';
import {fireEvent,render,screen,within} from '@testing-library/react';
import {Templates} from '../src/renderer/features/Templates';
import {catalog} from './fixture';
import {begin,resetSession,selectProduct,selectLayout,useSession} from '../src/renderer/stores/session';
// Canvas rendering is covered in Electron; this test preserves the catalog interaction checks.
vi.mock('../src/renderer/features/designs/Surface',()=>({Surface:()=> <div aria-label="Design preview"/>}));
beforeEach(()=>{resetSession();begin('product');selectProduct(catalog,'portrait');selectLayout(catalog,'single')});
it('updates the selected preview, filters favorites, and resets empty search',()=>{render(<Templates catalog={catalog}/>);fireEvent.click(screen.getByRole('button',{name:'Select Retro Paint'}));expect(within(screen.getByRole('complementary')).getByRole('heading',{name:'Retro Paint'})).toBeInTheDocument();expect(useSession.getState().templateId).toBe('paint');fireEvent.click(within(screen.getByRole('complementary')).getByRole('button',{name:'Add to favorites'}));fireEvent.click(screen.getByRole('button',{name:'Favorites'}));expect(screen.getAllByRole('button',{name:/^Select /})).toHaveLength(1);fireEvent.change(screen.getByRole('textbox',{name:'Search templates'}),{target:{value:'absent'}});expect(screen.getByText('No styles found')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'Reset filters'}));expect(screen.getAllByRole('button',{name:/^Select /})).toHaveLength(6)});
