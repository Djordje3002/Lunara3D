# Lunara3D

**[Open the interactive demo](https://djordje3002.github.io/Lunara3D/)** · Belgrade, Serbia · Serbian interface

Lunara Kej is a fictional waterfront residence. Explore the façade at two times of day, pull out a floor in a rotating model, and step inside a furnished apartment. The demo runs in the browser without a build step, backend or external dependencies.

![The river-facing balconies of Lunara Kej at dusk](tower.jpg)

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
