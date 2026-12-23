import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeTheme,normalizeRadii,radiusDefaults,radiusToken} from '../src/dom/theme.mjs';
test('theme contract validates controls and keeps unknown application settings out of the UI layer',()=>{
  assert.equal(normalizeTheme({theme:'dark',blur:16,contrast:0,applicationSecret:'not portable'}).theme,'dark');
  assert.equal(normalizeTheme({material:'frosted'}).material,'frosted');
  assert.equal('applicationSecret' in normalizeTheme({applicationSecret:'not portable'}),false);
  for(const value of [{theme:'blue'},{material:'metal'},{motion:false},{accent:'red'},{blur:0},{contrast:.5},{contrast:'0.2'},{motionDuration:99},{motionDistance:49},{pressScale:.8},{textOverflow:'hidden'}]) assert.throws(()=>normalizeTheme(value));
});
test('component families have independent radii with a rounded sidebar default',()=>{
  const theme=normalizeTheme({radii:{button:10,input:'pill',sidebarItem:18,menuItem:8}});
  assert.equal(theme.radii.button,10);assert.equal(theme.radii.input,'pill');assert.equal(theme.radii.sidebarItem,18);assert.equal(theme.radii.tag,radiusDefaults.tag);
  assert.equal(normalizeTheme().radii.sidebarItem,14);assert.equal(radiusToken('sidebarItem'),'--tblu-radius-sidebar-item');
  for(const value of [null,[],{button:'square'},{input:-1},{menu:Infinity},{card:65},{unknown:12},{toString:12}])assert.throws(()=>normalizeRadii(value));
});
