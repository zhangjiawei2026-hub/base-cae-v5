import React from 'react';
import {GLYPHS,AI_MARK} from './ledger/icons';
import {LAYERS,GLYPH_DEFS} from './ledger/glyph-svg';

export function GlyphDefs(){return <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true" focusable="false"><defs dangerouslySetInnerHTML={{__html:GLYPH_DEFS}}/></svg>;}

function AiMark({className='',...props}){
 return <svg {...props} className={`command-icon glyph ai-mark ai-symbol ${className}`} viewBox="10 10 60 60" aria-hidden="true">
  <defs>
   <radialGradient id="aim-glow" cx="40" cy="42" r="40" gradientUnits="userSpaceOnUse"><stop offset=".66" stopColor="#2F6BFF" stopOpacity=".5"/><stop offset="1" stopColor="#2F6BFF" stopOpacity="0"/></radialGradient>
   <radialGradient id="aim-b" cx="30" cy="22" r="44" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5A9CFF"/><stop offset=".55" stopColor="#2160F2"/><stop offset="1" stopColor="#0F2FB0"/></radialGradient>
   <radialGradient id="aim-rim" cx="40" cy="40" r="29" gradientUnits="userSpaceOnUse"><stop offset=".8" stopColor="#9FD8FF" stopOpacity="0"/><stop offset="1" stopColor="#9FD8FF" stopOpacity=".55"/></radialGradient>
   <linearGradient id="aim-a1" x1="18" y1="34" x2="48" y2="15" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5FE6FF" stopOpacity="0"/><stop offset=".6" stopColor="#6EF0FF"/><stop offset="1" stopColor="#C8FBFF"/></linearGradient>
   <linearGradient id="aim-a2" x1="62" y1="46" x2="32" y2="65" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5FE6FF" stopOpacity="0"/><stop offset=".6" stopColor="#6EF0FF"/><stop offset="1" stopColor="#C8FBFF"/></linearGradient>
   <linearGradient id="aim-t" x1="26" y1="27" x2="40" y2="53" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFFFFF"/><stop offset="1" stopColor="#B9D2FF"/></linearGradient>
  </defs>
  <circle cx="40" cy="40" r="29" fill="url(#aim-b)"/><circle cx="40" cy="40" r="29" fill="url(#aim-rim)"/>
  <path d="M21 26A27 13 -25 0 1 52 16" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="5" strokeLinecap="round"/>
  <path d="M18.5 36A22 22 0 0 1 45 18.6" fill="none" stroke="url(#aim-a1)" strokeWidth="3.4" strokeLinecap="round"/>
  <path d="M61.5 44A22 22 0 0 1 35 61.4" fill="none" stroke="url(#aim-a2)" strokeWidth="3.4" strokeLinecap="round"/>
  <path d="M23.5 52L34.5 27.5H41.2L40.4 52H34.6L34.8 47.2H29.8L27.6 52ZM31.8 42.6H35L35.5 34.8Z" fill="url(#aim-t)" fillRule="evenodd"/>
  <path d="M45.2 27.5H51.6L50.4 52H44Z" fill="#fff"/><path d="M45.2 27.5H51.6L51.45 30.3H45.05Z" fill="#8FF4FF"/>
 </svg>;
}

export function AiHero(){
 return <svg className="ai-hero" viewBox="0 0 80 80" width="64" height="64" aria-hidden="true" focusable="false">
  <defs>
   <radialGradient id="aih-b" cx="30" cy="22" r="44" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5A9CFF"/><stop offset=".55" stopColor="#2160F2"/><stop offset="1" stopColor="#0F2FB0"/></radialGradient>
   <radialGradient id="aih-rim" cx="40" cy="40" r="29" gradientUnits="userSpaceOnUse"><stop offset=".8" stopColor="#9FD8FF" stopOpacity="0"/><stop offset="1" stopColor="#9FD8FF" stopOpacity=".55"/></radialGradient>
   <linearGradient id="aih-a1" x1="18" y1="34" x2="48" y2="15" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5FE6FF" stopOpacity="0"/><stop offset=".6" stopColor="#6EF0FF"/><stop offset="1" stopColor="#C8FBFF"/></linearGradient>
   <linearGradient id="aih-a2" x1="62" y1="46" x2="32" y2="65" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5FE6FF" stopOpacity="0"/><stop offset=".6" stopColor="#6EF0FF"/><stop offset="1" stopColor="#C8FBFF"/></linearGradient>
   <linearGradient id="aih-t" x1="26" y1="27" x2="40" y2="53" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFFFFF"/><stop offset="1" stopColor="#B9D2FF"/></linearGradient>
  </defs>
  <circle cx="40" cy="40" r="29" fill="url(#aih-b)"/><circle cx="40" cy="40" r="29" fill="url(#aih-rim)"/>
  <path d="M21 26A27 13 -25 0 1 52 16" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="5" strokeLinecap="round"/>
  <path d="M18.5 36A22 22 0 0 1 45 18.6" fill="none" stroke="url(#aih-a1)" strokeWidth="3.4" strokeLinecap="round"/>
  <path d="M61.5 44A22 22 0 0 1 35 61.4" fill="none" stroke="url(#aih-a2)" strokeWidth="3.4" strokeLinecap="round"/>
  <path d="M23.5 52L34.5 27.5H41.2L40.4 52H34.6L34.8 47.2H29.8L27.6 52ZM31.8 42.6H35L35.5 34.8Z" fill="url(#aih-t)" fillRule="evenodd"/>
  <path d="M45.2 27.5H51.6L50.4 52H44Z" fill="#fff"/><path d="M45.2 27.5H51.6L51.45 30.3H45.05Z" fill="#8FF4FF"/>
 </svg>;
}

export function CommandIcon({name,className='',...props}){
 if(name==='ai')return <AiMark className={className} {...props}/>;
 const g=GLYPHS[name];if(!g)return null;
 return <svg {...props} className={`command-icon glyph gc-${g.c} ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {LAYERS.filter(([k])=>g[k]).map(([k,cls])=><path key={k} className={cls} d={g[k]}/>)}
  {g.t&&g.t.map(([x,y,fs,v,acc],i)=><text key={i} className={acc?'gl-tx gl-tx-a':'gl-tx'} x={x} y={y} fontSize={fs} textAnchor="middle" stroke="none">{v}</text>)}
  {['loadcase','combination','movingCase'].includes(name)&&<text x="17" y="22" fontSize="7" fontWeight="700" stroke="none" fill="#3a475a" textAnchor="middle">LC</text>}
 </svg>;
}
export const hasCommandIcon=name=>name==='ai'||name in GLYPHS;
