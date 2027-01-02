<script setup>
import grainTexture from '../assets/architectural-grain.png'
</script>

<template>
  <svg
    class="architecture"
    viewBox="0 0 620 620"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#52634f" />
        <stop offset="0.48" stop-color="#354437" />
        <stop offset="1" stop-color="#202b22" />
      </linearGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="1" y2="0.85">
        <stop stop-color="#c0c7a9" />
        <stop offset="0.35" stop-color="#87977a" />
        <stop offset="0.7" stop-color="#586d53" />
        <stop offset="1" stop-color="#344538" />
      </linearGradient>
      <linearGradient id="recess" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#29372c" />
        <stop offset="0.55" stop-color="#1b251d" />
        <stop offset="1" stop-color="#111812" />
      </linearGradient>
      <linearGradient id="step" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#aeb99b" />
        <stop offset="1" stop-color="#485b48" />
      </linearGradient>
      <pattern id="flutes" width="9" height="12" patternUnits="userSpaceOnUse">
        <path d="M2 0V12" stroke="#253228" stroke-opacity=".35" stroke-width="2" />
        <path d="M4 0V12" stroke="#d2d8ba" stroke-opacity=".25" />
      </pattern>
      <pattern id="grain-tile" width="64" height="64" patternUnits="userSpaceOnUse">
        <image :href="grainTexture" width="64" height="64" />
      </pattern>
    </defs>
    <path fill="url(#wall)" d="M0 0h620v620H0z" />
    <g fill="none" stroke="#a3b193" stroke-opacity=".22">
      <path d="M-30 74 650 5M-30 132 650 63M-30 190 650 121M-30 248 650 179M-30 306 650 237M-30 364 650 295M-30 422 650 353M-30 480 650 411M-30 538 650 469" />
      <path d="M46 0v550M112 0v550M507 0v550M577 0v550" />
    </g>
    <!-- Stone arch and its recessed opening -->
    <path d="M105 535V246a205 205 0 0 1 410 0v289Z" fill="#19231b" opacity=".65" transform="translate(14 9)" />
    <path d="M105 535V246a205 205 0 0 1 410 0v289Z" fill="url(#stone)" />
    <path d="M125 535V246a185 185 0 0 1 370 0v289Z" fill="none" stroke="#c8d1ad" stroke-opacity=".7" stroke-width="2" />
    <path d="M143 535V246a167 167 0 0 1 334 0v289Z" fill="url(#recess)" />
    <path d="M143 535V246a167 167 0 0 1 334 0v289" fill="none" stroke="#52674f" stroke-width="5" />
    <!-- Receding arches -->
    <path d="M179 535V270a139 139 0 0 1 278 0v265Z" fill="url(#stone)" />
    <path d="M197 535V270a121 121 0 0 1 242 0v265Z" fill="url(#recess)" />
    <path d="M197 535V270a121 121 0 0 1 242 0v265" fill="none" stroke="#afbd98" stroke-opacity=".65" stroke-width="2" />
    <path d="M224 535V292a98 98 0 0 1 196 0v243Z" fill="url(#stone)" />
    <path d="M240 535V292a82 82 0 0 1 164 0v243Z" fill="url(#recess)" />
    <path d="M240 535V292a82 82 0 0 1 164 0v243" fill="none" stroke="#99aa86" stroke-width="2" />
    <g fill="#889b78">
      <path d="M105 270h38v265h-38zM477 270h38v265h-38z" />
      <path d="M105 270h38v265h-38zM477 270h38v265h-38z" fill="url(#flutes)" />
    </g>
    <g fill="url(#step)">
      <path d="M96 258h56v12H96zM468 258h56v12h-56zM94 520h60v15H94zM466 520h60v15h-60z" />
      <path d="M95 535h432l14 13H80zM80 548h461l16 15H64zM64 563h493l18 17H45zM45 580h530l23 22H22zM22 602h576l22 18H0z" />
    </g>
    <g fill="none" stroke="#b0be9d" stroke-opacity=".65">
      <path d="M80 548h461M64 563h493M45 580h530M22 602h576" />
      <path d="M105 246h38M477 246h38" />
    </g>
    <path class="grain-overlay" d="M0 0h620v620H0z" fill="url(#grain-tile)" opacity=".12" />
  </svg>
</template>

<style scoped>
.architecture {
  display: block;
  width: 100%;
  height: 100%;
}
.grain-overlay { mix-blend-mode: soft-light; }
</style>
