import { useEffect } from 'react'
import * as THREE_NS from 'three'
import TouchControls from './TouchControls.jsx'
import { loadEngine } from './engineLoader.js'
import './styles.css'

// The engine fills these containers via innerHTML, so React renders them once and never touches them again.
export default function App() {
  useEffect(() => { loadEngine(THREE_NS) }, [])
  return (
    <>
      <canvas id="c" />
      <div id="hud" className="hide">
        <div id="stat" /><div id="chk" /><div id="cross" />
        <div id="prompt" className="hide" /><div id="toasts" /><div id="tut" className="hide" /><div id="carry" />
      </div>
      <div id="cine" className="hide"><div id="sub" /><button id="skipcine" /></div>
      <div id="menu" className="ov"><div className="win" id="menuwin" /></div>
      <div id="pause" className="ov hide"><div className="win big"><div className="bar"><b id="pausetitle" /><button data-a="resume">✕</button></div><main id="pausemain" /></div></div>
      <div id="pc" className="ov hide"><div className="win big"><div className="bar"><b id="pctitle" /><span id="pcclock" className="mu" /><button data-a="closepc">✕</button></div><div className="pcbody"><nav id="pcnav" /><main id="pcmain" /></div></div></div>
      <div id="job" className="ov hide"><div className="win big"><div className="bar"><b id="jobtitle" /><button data-a="closejob">✕</button></div><div id="jobmain" /></div></div>
      <div id="modal" className="ov hide" style={{ zIndex: 9 }}><div className="win" id="modalwin" /></div>
      <div id="loading" className="hide"><div className="ldbox"><div id="ldtitle">MODGARAGE</div><div id="ldtxt" /><div className="ldbar"><i id="ldbar" /></div><div id="ldtip" /></div></div>
      <div id="fade" />
      <TouchControls />
    </>
  )
}
