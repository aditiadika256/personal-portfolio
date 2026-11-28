# Personal Portfolio

A spatial editorial portfolio presenting Aditia Dika's profile, case studies, research experience, credentials, and technical capabilities in a magazine-inspired layout.

## Language

**Spread**:
A single thematic chapter of the portfolio (Cover, Projects, Experience, Credentials, Skills, or Contact) pairing a visual showcase with scannable editorial copy.
_Avoid_: Page, slide, panel, tab

**SpreadCarousel**:
The horizontal multi-item browser inside a Spread that coordinates scroll-snap swiping, looping edge arrow controls, keyboard arrow navigation, and synchronized tab pills.
_Avoid_: Slider, tab bar, inner pager

**DeckStage**:
The interactive desktop presentation stage that coordinates spatial card progression, scroll synchronization, keyboard navigation, and active Spread switching.
_Avoid_: Carousel, wrapper, container

**DeckCard**:
An individual card surface representing one Spread on the spatial track, displaying preview context when inactive and hosting the HologramStage when active.
_Avoid_: MiniCard, tile, card item

**HologramStage**:
The interactive 3D showcase surface anchored to the active DeckCard, presenting a tactile spatial object or lightweight reduced-motion fallback for the current Spread or project.
_Avoid_: Widget, station, canvas, 3D viewer

**PortfolioRepository**:
The portfolio content source responsible for delivering profile, project, experience, education, certification, and skill records along with their origin status (live or fallback).
_Avoid_: API, hook, service, fetcher

**ProjectLabModal**:
The lazy-loaded interactive simulation overlay launched from a project Spread, demonstrating domain workflows such as NDVI spectral classification or DAMS telemetry with illustrative data.
_Avoid_: Sandbox popup, fake demo

**AdminMigrationModal**:
The utility overlay used by the portfolio owner to verify cloud connectivity and seed portfolio records from local fallback data.
_Avoid_: CMS dashboard, tester
