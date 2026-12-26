<h1 align="center">Lunara Kej</h1>

<p align="center">Pick a balcony on the Belgrade waterfront, pull its floor out of the tower and step inside the apartment.</p>

<p align="center"><a href="https://djordje3002.github.io/Lunara3D/"><strong>Explore in Serbian ↗</strong></a> &nbsp; · &nbsp; Canvas 2D · JavaScript · Belgrade, Serbia</p>

[![The river-facing balconies of Lunara Kej at dusk](tower.jpg)](https://djordje3002.github.io/Lunara3D/)

## From façade to floor plan

The interface is in Serbian. **Stan** opens the apartment, **Cena** compares prices and **Zakaži obilazak** creates a calendar event. Try the same layout on two floors to see how the view and price change.

## Try it

1. Choose a floor from **03–08** or click a balcony. Toggle the sun and moon to compare daylight and evening.
2. Select **3D model** and drag the building to rotate or tilt it. Change floors to watch the selected level separate from the stack.
3. Open **Stan**. The two markers on the cutaway lead to the living room and the main bedroom.
4. Open **Cena**. Compare floors and toggle a parking space to see the total change.
5. Choose **Zakaži obilazak** to download a one-hour calendar event in Belgrade time. This creates a local example only. No request is sent and no appointment is booked.

![Open apartment with a wraparound terrace and a view of the Sava](plan.jpg)

## Implementation

| File | Purpose |
| --- | --- |
| index.html | Views, controls, icons and accessible dialog |
| site.css | Responsive layout, scene transitions, lighting and reduced motion |
| site.js | Façade selection, room navigation, pricing and calendar export |
| model.js | Parametric geometry, orthographic projection and pointer inertia on Canvas 2D |
| lunara.svg | Original vector mark |
| Five JPG files | Original AI-generated architectural visualizations |

The photo view uses six SVG polygons in the same coordinate system as the façade image. A clipped upper section lifts when entering the apartment. The cutaway and rooms are rendered images. The separate interactive model projects rounded slabs, glazing, railings and planted terraces from 3D coordinates on every active frame. Rendering stops when the model is hidden or stationary.

The six example residences share a 142 m² concept plan, including a 26 m² terrace. Sample rates vary by floor. All prices, views, layouts and availability are illustrative.

## Run locally

Open `index.html` directly, or serve the repository root with `python3 -m http.server 8080` and visit [localhost:8080](http://localhost:8080). GitHub Pages serves the root of the main branch.

## Keyboard access

Use Tab and Enter to operate the controls. Up and Down select a floor. Focus the model and use Left or Right to rotate it. Escape closes the dialog or returns to the previous view. The interface respects the operating system's reduced-motion setting.

![Living room at blue hour](living.jpg)

[Explore in Serbian ↗](https://djordje3002.github.io/Lunara3D/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
